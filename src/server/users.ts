import crypto from "node:crypto";
import { promisify } from "node:util";
import { createServerFn } from "@tanstack/react-start";
import { MongoServerError, ObjectId } from "mongodb";
import z from "zod";
import { connectToDatabase } from "#/lib/db";
import { getAppSession } from "./session";

const scryptAsync = promisify(crypto.scrypt);
const SCRYPT_KEYLEN = 64;
const USER_COLLATION = { locale: "en", strength: 2 } as const;

interface UserDoc {
    _id: ObjectId;
    email: string;
    name: string;
    hash: string;
    salt: string;
}

export interface PublicUser {
    _id: string;
    email: string;
    name: string;
}

const loginSchema = z.object({
    name: z.string().trim().min(1, "User name is required").max(100),
    password: z.string().min(1, "Password is required").max(200),
    redirectTo: z.string().optional().default("/"),
});

const registerSchema = z.object({
    name: z.string().trim().min(5, "Name too short!").max(100),
    email: z.string().trim().toLowerCase().email("Invalid email format!").max(254),
    password: z.string().min(8, "Password too short!").max(200),
    token: z.string().min(1, "reCAPTCHA token is required"),
});

function sanitizeRedirect(redirectTo: string | undefined): string {
    if (!redirectTo || !redirectTo.startsWith("/") || redirectTo.startsWith("//")) {
        return "/";
    }
    return redirectTo;
}

async function hashPassword(password: string): Promise<{ salt: string; hash: string }> {
    const salt = crypto.randomBytes(16).toString("hex");
    const derived = (await scryptAsync(password, salt, SCRYPT_KEYLEN)) as Buffer;
    return { salt, hash: derived.toString("hex") };
}

async function verifyPassword(password: string, hashHex: string, salt: string): Promise<boolean> {
    const stored = Buffer.from(hashHex, "hex");
    if (stored.length !== SCRYPT_KEYLEN) {
        return false;
    }

    const derived = (await scryptAsync(password, salt, SCRYPT_KEYLEN)) as Buffer;
    return crypto.timingSafeEqual(stored, derived);
}

async function verifyRecaptcha(token: string, expectedAction: string): Promise<void> {
    const apiBase = process.env.RECAPTCHA_API;
    const secret = process.env.RECAPTCHA_SECRET;

    if (!apiBase || !secret) {
        throw new Error("reCAPTCHA environment variables are not configured");
    }

    const verifyUrl = new URL("siteverify", apiBase.endsWith("/") ? apiBase : `${apiBase}/`);
    const body = new URLSearchParams({ secret, response: token });

    const response = await fetch(verifyUrl, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
    });

    if (!response.ok) {
        throw new Error("Failed to verify reCAPTCHA token");
    }

    const verification = (await response.json()) as {
        success?: boolean;
        score?: number;
        action?: string;
    };

    if (!verification.success) {
        throw new Error("Invalid token");
    }

    if (typeof verification.score !== "number" || verification.score < 0.5) {
        throw new Error("Bot detected");
    }

    if (verification.action !== expectedAction) {
        throw new Error("Action mismatch");
    }
}

export const getCurrentUserFn = createServerFn({ method: "GET" }).handler(
    async (): Promise<PublicUser | null> => {
        const session = await getAppSession();
        const userId = session.sub;

        if (!userId || !ObjectId.isValid(userId)) {
            if (userId) {
                session.destroy();
            }
            return null;
        }

        const db = await connectToDatabase();
        const user = await db.collection<UserDoc>("users").findOne(
            { _id: new ObjectId(userId) },
            { projection: { hash: 0, salt: 0 } },
        );

        if (!user) {
            session.destroy();
            return null;
        }

        return {
            _id: user._id.toString(),
            email: user.email,
            name: user.name,
        };
    },
);

export const loginFn = createServerFn({ method: "POST" })
    .validator(loginSchema)
    .handler(async ({ data }): Promise<string> => {
        const db = await connectToDatabase();
        const user = await db
            .collection<UserDoc>("users")
            .findOne({ name: data.name }, { collation: USER_COLLATION });

        if (!user || !(await verifyPassword(data.password, user.hash, user.salt))) {
            throw new Error("Invalid username or password");
        }

        const session = await getAppSession();
        session.sub = user._id.toString();
        session.email = user.email;
        session.name = user.name;
        await session.save();

        return sanitizeRedirect(data.redirectTo);
    });

export const registerFn = createServerFn({ method: "POST" })
    .validator(registerSchema)
    .handler(async ({ data }): Promise<void> => {
        await verifyRecaptcha(data.token, "register");

        const db = await connectToDatabase();
        const users = db.collection<Omit<UserDoc, "_id">>("users");
        const { salt, hash } = await hashPassword(data.password);

        let insertedId: ObjectId;
        try {
            const result = await users.insertOne({
                name: data.name,
                email: data.email,
                salt,
                hash,
            });
            insertedId = result.insertedId;
        } catch (error) {
            if (error instanceof MongoServerError && error.code === 11000) {
                throw new Error("Username or email is already registered");
            }
            throw error;
        }

        const session = await getAppSession();
        session.sub = insertedId.toString();
        session.email = data.email;
        session.name = data.name;
        await session.save();
    });

export const logoutFn = createServerFn({ method: "POST" }).handler(async (): Promise<void> => {
    const session = await getAppSession();
    session.destroy();
});
