import { createServerFn } from "@tanstack/react-start";
import { ObjectId } from "mongodb";
import z from "zod";
import { connectToDatabase } from "#/lib/db";
import { getAppSession } from "./session";
import { generateTuneFn } from "./generate-tune";
import { base36ToBase10 } from "#/utils";

const DRAFT_LIMIT = 300;

export interface DraftDoc {
    _id: ObjectId;
    user_id: ObjectId;
    seed: string;
    temperature: number;
    top_k: number;
    prompt: string;
    created_at: Date;
    abc_notation?: string;
    publish_name?: string;
}

export interface DraftDTO {
    _id: string;
    seed: string;
    temperature: number;
    top_k: number;
    prompt: string;
    created_at: string;
    abc_notation?: string;
    publish_name?: string;
}

const draftInputSchema = z.object({
    seed: z.string().min(1, "Seed must be at least 1 character"),
    prompt: z.string().min(1, "Prompt must be at least 1 character"),
    temperature: z.number().default(0.8),
    top_k: z.number().int().default(15),
    max_new_tokens: z.number().optional(),
});

async function requireUserId(): Promise<ObjectId> {
    const session = await getAppSession();
    const userId = session.sub;
    if (!userId || !ObjectId.isValid(userId)) {
        throw new Error("Unauthorized");
    }
    return new ObjectId(userId);
}

export const pushDraft = createServerFn({ method: "POST" })
    .validator(draftInputSchema)
    .handler(async ({ data }) => {
        const userId = await requireUserId();
        const db = await connectToDatabase();
        const collection = db.collection<DraftDoc>("drafts");
        const now = new Date();

        const filter = {
            user_id: userId,
            seed: data.seed,
            temperature: data.temperature,
            top_k: data.top_k,
            prompt: data.prompt,
        };

        const result = await collection.findOneAndUpdate(
            filter,
            {
                $setOnInsert: {
                    _id: new ObjectId(),
                    created_at: now,
                },
            },
            {
                upsert: true,
                returnDocument: "after",
            },
        );

        if (!result) {
            throw new Error("Failed to upsert draft");
        }

        const overflow = await collection
            .find({ user_id: userId }, { projection: { _id: 1 } })
            .sort({ created_at: -1 })
            .skip(DRAFT_LIMIT)
            .toArray();

        if (overflow.length > 0) {
            await collection.deleteMany({
                _id: { $in: overflow.map((doc) => doc._id) },
            });
        }

        return {
            ok: true,
            id: result._id.toHexString(),
            created_at: result.created_at.toISOString(),
        };
    });

export const getDraftCount = createServerFn({ method: "GET" }).handler(async (): Promise<number> => {
    const userId = await requireUserId();
    const db = await connectToDatabase();
    return db.collection<DraftDoc>("drafts").countDocuments({ user_id: userId });
});

export const getPushStatus = createServerFn({ method: "GET" })
    .validator(draftInputSchema)
    .handler(async ({ data }) => {
        const userId = await requireUserId();
        const db = await connectToDatabase();
        const existing = await db.collection<DraftDoc>("drafts").findOne(
            {
                user_id: userId,
                seed: data.seed,
                temperature: data.temperature,
                top_k: data.top_k,
                prompt: data.prompt,
            },
            { projection: { _id: 1 } },
        );

        return { canPush: !existing };
    });

export const getDrafts = createServerFn({ method: "GET" }).handler(async (): Promise<DraftDTO[]> => {
    const userId = await requireUserId();
    const db = await connectToDatabase();
    const collection = db.collection<DraftDoc>("drafts");

    const docs = await collection
        .find(
            { user_id: userId },
            {
                projection: {
                    user_id: 0,
                },
            },
        )
        .sort({ created_at: -1 })
        .toArray();

    return docs.map((doc) => ({
        _id: doc._id.toHexString(),
        seed: doc.seed,
        temperature: doc.temperature,
        top_k: doc.top_k,
        prompt: doc.prompt,
        created_at: doc.created_at.toISOString(),
        ...(doc.abc_notation !== undefined ? { abc_notation: doc.abc_notation } : {}),
        ...(doc.publish_name !== undefined ? { publish_name: doc.publish_name } : {}),
    }));
});

const deleteDraftSchema = z.object({
    id: z.string().refine((val) => ObjectId.isValid(val), {
        message: "Invalid draft id",
    }),
});

export const deleteDraft = createServerFn({ method: "POST" })
    .validator(deleteDraftSchema)
    .handler(async ({ data }) => {
        const userId = await requireUserId();
        const db = await connectToDatabase();
        const collection = db.collection<DraftDoc>("drafts");

        const result = await collection.deleteOne({
            _id: new ObjectId(data.id),
            user_id: userId,
        });

        if (result.deletedCount === 0) {
            throw new Error("Draft not found");
        }

        return { ok: true, id: data.id };
    });

export interface ShareTuneInput {
    id: string
    tuneName: string
}

export interface UnshareTuneInput {
    id: string
}

export interface ShareTuneResponse {
    id: string
    isShared: boolean
    tuneName?: string
}

const shareTuneSchema = z.object({
    id: z.string().refine((val) => ObjectId.isValid(val), {
        message: "Invalid draft id",
    }),
    tuneName: z
        .string()
        .trim()
        .min(1, "Tune name is required")
        .max(80, "Tune name must be 80 characters or less"),
});

export const shareTune = createServerFn({ method: "POST" })
    .validator(shareTuneSchema)
    .handler(async ({ data }): Promise<ShareTuneResponse> => {
        const userId = await requireUserId();
        const db = await connectToDatabase();
        const collection = db.collection<DraftDoc>("drafts");
        const draftId = new ObjectId(data.id);

        const draft = await collection.findOne({
            _id: draftId,
            user_id: userId,
        });

        if (!draft) {
            throw new Error("Draft not found");
        }

        const abcNotation = await generateTuneFn({
            data: {
                prompt: draft.prompt,
                max_new_tokens: 1500,
                temperature: draft.temperature,
                top_k: draft.top_k,
                seed: base36ToBase10(draft.seed),
            },
        });

        const updated = await collection.updateOne(
            {
                _id: draftId,
                user_id: userId,
            },
            {
                $set: {
                    abc_notation: abcNotation,
                    publish_name: data.tuneName,
                },
            },
        );

        if (updated.matchedCount === 0) {
            throw new Error("Draft not found");
        }

        return {
            id: data.id,
            isShared: true,
            tuneName: data.tuneName,
        };
    });

export const renameSharedTune = createServerFn({ method: "POST" })
    .validator(shareTuneSchema)
    .handler(async ({ data }): Promise<ShareTuneResponse> => {
        const userId = await requireUserId();
        const db = await connectToDatabase();
        const collection = db.collection<DraftDoc>("drafts");
        const draftId = new ObjectId(data.id);

        const updated = await collection.updateOne(
            {
                _id: draftId,
                user_id: userId,
                publish_name: { $exists: true },
            },
            {
                $set: {
                    publish_name: data.tuneName,
                },
            },
        );

        if (updated.matchedCount === 0) {
            throw new Error("Shared draft not found");
        }

        return {
            id: data.id,
            isShared: true,
            tuneName: data.tuneName,
        };
    });

export const unshareTune = createServerFn({ method: "POST" })
    .validator(deleteDraftSchema)
    .handler(async ({ data }): Promise<ShareTuneResponse> => {
        const userId = await requireUserId();
        const db = await connectToDatabase();
        const collection = db.collection<DraftDoc>("drafts");
        const draftId = new ObjectId(data.id);

        const updated = await collection.updateOne(
            {
                _id: draftId,
                user_id: userId,
            },
            {
                $unset: {
                    abc_notation: "",
                    publish_name: "",
                },
            },
        );

        if (updated.matchedCount === 0) {
            throw new Error("Draft not found");
        }

        return {
            id: data.id,
            isShared: false,
        };
    });

export interface SharedTuneDTO {
    _id: string;
    user_name: string;
    publish_name: string;
    abc_notation: string;
    created_at: string;
}

interface SharedTuneAggDoc {
    _id: ObjectId;
    publish_name: string;
    abc_notation: string;
    created_at: Date;
    user_name: string;
}

export const getShared = createServerFn({ method: "GET" }).handler(
    async (): Promise<SharedTuneDTO[]> => {
        const db = await connectToDatabase();
        const collection = db.collection<DraftDoc>("drafts");

        const docs = await collection
            .aggregate<SharedTuneAggDoc>([
                {
                    $match: {
                        publish_name: { $exists: true, $ne: "" },
                        abc_notation: { $exists: true, $ne: "" },
                    },
                },
                {
                    $sort: { created_at: -1 },
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "user_id",
                        foreignField: "_id",
                        pipeline: [{ $project: { _id: 0, name: 1 } }],
                        as: "author",
                    },
                },
                {
                    $project: {
                        _id: 1,
                        publish_name: 1,
                        abc_notation: 1,
                        created_at: 1,
                        user_name: {
                            $ifNull: [{ $first: "$author.name" }, "Unknown"],
                        },
                    },
                },
            ])
            .toArray();

        return docs.map((doc) => ({
            _id: doc._id.toHexString(),
            user_name: doc.user_name,
            publish_name: doc.publish_name,
            abc_notation: doc.abc_notation,
            created_at: doc.created_at.toISOString(),
        }));
    },
);
