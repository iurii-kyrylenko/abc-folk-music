import { createServerFn } from "@tanstack/react-start";
import { MongoServerError, ObjectId } from "mongodb";
import z from "zod";
import { connectToDatabase } from "#/lib/db";
import { getAppSession } from "./session";
import { generateTune } from "./generate-tune";
import { base36ToBase10 } from "#/utils";

const DRAFT_LIMIT = 300;

export interface TuneDoc {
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

export interface TuneLikeDoc {
    _id: ObjectId;
    tune_id: ObjectId;
    user_id: ObjectId;
    created_at: Date;
}

export interface TuneDTO {
    _id: string;
    seed: string;
    temperature: number;
    top_k: number;
    prompt: string;
    created_at: string;
    abc_notation?: string;
    publish_name?: string;
    like_count: number;
}

interface TuneAggDoc {
    _id: ObjectId;
    seed: string;
    temperature: number;
    top_k: number;
    prompt: string;
    created_at: Date;
    abc_notation?: string;
    publish_name?: string;
    like_count: number;
}

const tuneInputSchema = z.object({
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

export const pushTune = createServerFn({ method: "POST" })
    .validator(tuneInputSchema)
    .handler(async ({ data }) => {
        const userId = await requireUserId();
        const db = await connectToDatabase();
        const collection = db.collection<TuneDoc>("tunes");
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
            throw new Error("Failed to upsert tune");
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

export const getTuneCount = createServerFn({ method: "GET" }).handler(async (): Promise<number> => {
    const userId = await requireUserId();
    const db = await connectToDatabase();
    return db.collection<TuneDoc>("tunes").countDocuments({ user_id: userId });
});

export const getPushStatus = createServerFn({ method: "GET" })
    .validator(tuneInputSchema)
    .handler(async ({ data }) => {
        const userId = await requireUserId();
        const db = await connectToDatabase();
        const existing = await db.collection<TuneDoc>("tunes").findOne(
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

export const getTunes = createServerFn({ method: "GET" }).handler(async (): Promise<TuneDTO[]> => {
    const userId = await requireUserId();
    const db = await connectToDatabase();
    const collection = db.collection<TuneDoc>("tunes");

    const docs = await collection
        .aggregate<TuneAggDoc>([
            { $match: { user_id: userId } },
            { $sort: { created_at: -1 } },
            {
                $lookup: {
                    from: "tune_likes",
                    localField: "_id",
                    foreignField: "tune_id",
                    pipeline: [{ $count: "count" }],
                    as: "like_meta",
                },
            },
            {
                $project: {
                    _id: 1,
                    seed: 1,
                    temperature: 1,
                    top_k: 1,
                    prompt: 1,
                    created_at: 1,
                    abc_notation: 1,
                    publish_name: 1,
                    like_count: {
                        $ifNull: [{ $first: "$like_meta.count" }, 0],
                    },
                },
            },
        ])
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
        like_count: doc.like_count,
    }));
});

const deleteTuneSchema = z.object({
    id: z.string().refine((val) => ObjectId.isValid(val), {
        message: "Invalid tune id",
    }),
});

export const deleteTune = createServerFn({ method: "POST" })
    .validator(deleteTuneSchema)
    .handler(async ({ data }) => {
        const userId = await requireUserId();
        const db = await connectToDatabase();
        const collection = db.collection<TuneDoc>("tunes");
        const tuneId = new ObjectId(data.id);

        const result = await collection.deleteOne({
            _id: tuneId,
            user_id: userId,
        });

        if (result.deletedCount === 0) {
            throw new Error("Tune not found");
        }

        await db.collection<TuneLikeDoc>("tune_likes").deleteMany({
            tune_id: tuneId,
        });

        return { ok: true, id: data.id };
    });

export interface ShareTuneInput {
    id: string;
    tuneName: string;
}

export interface UnshareTuneInput {
    id: string;
}

export interface ShareTuneResponse {
    id: string;
    isShared: boolean;
    tuneName?: string;
}

const shareTuneSchema = z.object({
    id: z.string().refine((val) => ObjectId.isValid(val), {
        message: "Invalid tune id",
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
        const collection = db.collection<TuneDoc>("tunes");
        const tuneId = new ObjectId(data.id);

        const tune = await collection.findOne({
            _id: tuneId,
            user_id: userId,
        });

        if (!tune) {
            throw new Error("Tune not found");
        }

        const duplicate = await collection.findOne(
            {
                _id: { $ne: tuneId },
                prompt: tune.prompt,
                temperature: tune.temperature,
                top_k: tune.top_k,
                seed: tune.seed,
                publish_name: { $exists: true, $ne: "" },
            },
            { projection: { _id: 1, publish_name: 1 } },
        );

        if (duplicate) {
            throw new Error(
                `This tune is already shared as "${duplicate.publish_name}"`,
            );
        }

        const abcNotation = await generateTune({
            prompt: tune.prompt,
            max_new_tokens: 1500,
            temperature: tune.temperature,
            top_k: tune.top_k,
            seed: base36ToBase10(tune.seed),
        });

        let updated;
        try {
            updated = await collection.updateOne(
                {
                    _id: tuneId,
                    user_id: userId,
                },
                {
                    $set: {
                        abc_notation: abcNotation,
                        publish_name: data.tuneName,
                    },
                },
            );
        } catch (error) {
            if (error instanceof MongoServerError && error.code === 11000) {
                throw new Error("A tune with these exact parameters is already shared");
            }
            throw error;
        }

        if (updated.matchedCount === 0) {
            throw new Error("Tune not found");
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
        const collection = db.collection<TuneDoc>("tunes");
        const tuneId = new ObjectId(data.id);

        const updated = await collection.updateOne(
            {
                _id: tuneId,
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
            throw new Error("Shared tune not found");
        }

        return {
            id: data.id,
            isShared: true,
            tuneName: data.tuneName,
        };
    });

export const unshareTune = createServerFn({ method: "POST" })
    .validator(deleteTuneSchema)
    .handler(async ({ data }): Promise<ShareTuneResponse> => {
        const userId = await requireUserId();
        const db = await connectToDatabase();
        const collection = db.collection<TuneDoc>("tunes");
        const tuneId = new ObjectId(data.id);

        const updated = await collection.updateOne(
            {
                _id: tuneId,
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
            throw new Error("Tune not found");
        }

        await db.collection<TuneLikeDoc>("tune_likes").deleteMany({
            tune_id: tuneId,
        });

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
    seed: string;
    temperature: number;
    top_k: number;
    prompt: string;
    created_at: string;
    like_count: number;
    liked_by_me: boolean;
    is_mine: boolean;
}

interface SharedTuneAggDoc {
    _id: ObjectId;
    publish_name: string;
    abc_notation: string;
    seed: string;
    temperature: number;
    top_k: number;
    prompt: string;
    created_at: Date;
    user_name: string;
    like_count: number;
    liked_by_me: boolean;
    is_mine: boolean;
}

export const getShared = createServerFn({ method: "GET" }).handler(
    async (): Promise<SharedTuneDTO[]> => {
        const currentUserId = await requireUserId();
        const db = await connectToDatabase();
        const collection = db.collection<TuneDoc>("tunes");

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
                    $lookup: {
                        from: "tune_likes",
                        localField: "_id",
                        foreignField: "tune_id",
                        pipeline: [{ $project: { _id: 0, user_id: 1 } }],
                        as: "likes",
                    },
                },
                {
                    $project: {
                        _id: 1,
                        publish_name: 1,
                        abc_notation: 1,
                        seed: 1,
                        temperature: 1,
                        top_k: 1,
                        prompt: 1,
                        created_at: 1,
                        user_name: {
                            $ifNull: [{ $first: "$author.name" }, "Unknown"],
                        },
                        like_count: { $size: "$likes" },
                        liked_by_me: { $in: [currentUserId, "$likes.user_id"] },
                        is_mine: { $eq: ["$user_id", currentUserId] },
                    },
                },
            ])
            .toArray();

        return docs.map((doc) => ({
            _id: doc._id.toHexString(),
            user_name: doc.user_name,
            publish_name: doc.publish_name,
            abc_notation: doc.abc_notation,
            seed: doc.seed,
            temperature: doc.temperature,
            top_k: doc.top_k,
            prompt: doc.prompt,
            created_at: doc.created_at.toISOString(),
            like_count: doc.like_count,
            liked_by_me: doc.liked_by_me,
            is_mine: doc.is_mine,
        }));
    },
);

export interface ToggleTuneLikeResponse {
    id: string;
    liked: boolean;
    likeCount: number;
}

export const toggleTuneLike = createServerFn({ method: "POST" })
    .validator(deleteTuneSchema)
    .handler(async ({ data }): Promise<ToggleTuneLikeResponse> => {
        const userId = await requireUserId();
        const db = await connectToDatabase();
        const tuneId = new ObjectId(data.id);

        const sharedTune = await db.collection<TuneDoc>("tunes").findOne(
            {
                _id: tuneId,
                publish_name: { $exists: true, $ne: "" },
                abc_notation: { $exists: true, $ne: "" },
            },
            { projection: { _id: 1, user_id: 1 } },
        );

        if (!sharedTune) {
            throw new Error("Shared tune not found");
        }

        if (sharedTune.user_id.equals(userId)) {
            throw new Error("You cannot like your own tune");
        }

        const likes = db.collection<TuneLikeDoc>("tune_likes");
        const deleted = await likes.deleteOne({
            tune_id: tuneId,
            user_id: userId,
        });

        let liked: boolean;
        if (deleted.deletedCount > 0) {
            liked = false;
        } else {
            try {
                await likes.insertOne({
                    _id: new ObjectId(),
                    tune_id: tuneId,
                    user_id: userId,
                    created_at: new Date(),
                });
            } catch (error) {
                if (!(error instanceof MongoServerError && error.code === 11000)) {
                    throw error;
                }
            }
            liked = true;
        }

        const likeCount = await likes.countDocuments({ tune_id: tuneId });

        return {
            id: data.id,
            liked,
            likeCount,
        };
    });
