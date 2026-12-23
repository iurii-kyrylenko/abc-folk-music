import { createServerFn } from "@tanstack/react-start";
import { ObjectId } from "mongodb";
import z from "zod";
import { connectToDatabase } from "#/lib/db";
import { getAppSession } from "./session";

const DRAFT_LIMIT = 300;

export interface DraftDoc {
    _id: ObjectId;
    user_id: ObjectId;
    seed: string;
    temperature: number;
    top_k: number;
    prompt: string;
    modified_at: Date;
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
                $set: { modified_at: now },
                $setOnInsert: { _id: new ObjectId() },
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
            .sort({ modified_at: -1 })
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
            modified_at: result.modified_at.toISOString(),
        };
    });

export const getPushStatus = createServerFn({ method: "GET" })
    .validator(draftInputSchema)
    .handler(async ({ data }) => {
        const userId = await requireUserId();
        const db = await connectToDatabase();
        const collection = db.collection<DraftDoc>("drafts");

        const [latest, draftCount] = await Promise.all([
            collection.findOne(
                { user_id: userId },
                {
                    sort: { modified_at: -1 },
                    projection: {
                        prompt: 1,
                        seed: 1,
                        temperature: 1,
                        top_k: 1,
                    },
                },
            ),
            collection.countDocuments({ user_id: userId }),
        ]);

        if (!latest) {
            return { canPush: true, draftCount };
        }

        const isSameAsLatest =
            latest.prompt === data.prompt &&
            latest.seed === data.seed &&
            latest.temperature === data.temperature &&
            latest.top_k === data.top_k;

        return { canPush: !isSameAsLatest, draftCount };
    });

export interface DraftDTO {
    _id: string;
    seed: string;
    temperature: number;
    top_k: number;
    prompt: string;
    modified_at: string;
}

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
        .sort({ modified_at: -1 })
        .toArray();

    return docs.map((doc) => ({
        _id: doc._id.toHexString(),
        seed: doc.seed,
        temperature: doc.temperature,
        top_k: doc.top_k,
        prompt: doc.prompt,
        modified_at: doc.modified_at.toISOString(),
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
