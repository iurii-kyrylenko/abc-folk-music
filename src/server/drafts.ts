import { createServerFn } from "@tanstack/react-start";
import { ObjectId } from "mongodb";
import z from "zod";
import { connectToDatabase } from "#/lib/db";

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

const pushDraftSchema = z.object({
    userId: z.string().refine((val) => ObjectId.isValid(val), {
        message: "Invalid userId ObjectId",
    }),
    generateInput: z.object({
        seed: z.string().min(1, "Seed must be at least 1 character"),
        prompt: z.string().min(1, "Prompt must be at least 1 character"),
        temperature: z.number().default(0.8),
        top_k: z.number().int().default(15),
        max_new_tokens: z.number().optional(),
    }),
});

export const pushDraft = createServerFn({ method: "POST" })
    .validator(pushDraftSchema)
    .handler(async ({ data }) => {
        const db = await connectToDatabase();
        const collection = db.collection<DraftDoc>("drafts");
        const userId = new ObjectId(data.userId);
        const now = new Date();

        const filter = {
            user_id: userId,
            seed: data.generateInput.seed,
            temperature: data.generateInput.temperature,
            top_k: data.generateInput.top_k,
            prompt: data.generateInput.prompt,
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

        // Remove oldest draft(s) if the user exceeds DRAFT_LIMIT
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
    .validator(pushDraftSchema)
    .handler(async ({ data }) => {
        const db = await connectToDatabase();
        const collection = db.collection<DraftDoc>("drafts");

        const latest = await collection.findOne(
            { user_id: new ObjectId(data.userId) },
            {
                sort: { modified_at: -1 },
                projection: {
                    prompt: 1,
                    seed: 1,
                    temperature: 1,
                    top_k: 1,
                },
            },
        );

        if (!latest) {
            return { canPush: true };
        }

        const { prompt, seed, temperature, top_k } = data.generateInput;
        const isSameAsLatest =
            latest.prompt === prompt &&
            latest.seed === seed &&
            latest.temperature === temperature &&
            latest.top_k === top_k;

        return { canPush: !isSameAsLatest };
    });
