import crypto from "crypto";
import { createServerFn } from "@tanstack/react-start";
import { getAppSession } from "./session";
import { ObjectId } from "mongodb";
import { connectToDatabase } from "#/lib/db";

interface UserDoc {
    _id: ObjectId;
    email: string;
    name: string;
    hash: string;
    salt: string;
}

export const getCurrentUserFn = createServerFn({ method: 'GET' }).handler(
    async () => {
        const session = await getAppSession();
        const userId = session.sub;

        if (!userId) {
            return null;
        }

        const db = await connectToDatabase();

        const user = await db
            .collection<UserDoc>("users")
            .findOne({ _id: new ObjectId(userId) });

        if (!user) {
            return null;
        }

        const { _id, hash, salt, ...rest } = user;

        return { _id: _id.toString(), ...rest };
    },
);
export const loginFn = createServerFn({ method: "POST" })
    .validator((data: { name: string; password: string; redirectTo: string }) => data)
    .handler(async ({ data }) => {
        const db = await connectToDatabase();

        const user = await db
            .collection<UserDoc>("users")
            .findOne({ name: data.name });

        if (!user) {
            throw new Error(`User ${data.name} is not registered`);
        }

        if (!checkPassword(data.password, user.hash, user.salt)) {
            throw new Error("Password does not match");
        }

        const session = await getAppSession();
        session.sub = user._id.toString();
        session.email = user.email;
        session.name = user.name;
        await session.save();

        return data.redirectTo;
    });

export const registerFn = createServerFn({ method: "POST" })
    .validator((data: { name: string; email: string; password: string, token: string }) => data)
    .handler(async ({ data }) => {
        // Verify reCaptcha token
        const response = await fetch(`${process.env.RECAPTCHA_API}siteverify`, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: `secret=${process.env.RECAPTCHA_SECRET}&response=${data.token}`,
        });

        const verification = await response.json();

        if (!verification.success) {
            // Token was invalid, expired, or secret key was wrong
            throw new Error("Invalid token");
        }

        if (verification.score < 0.5) {
            // Likely a bot, even though success was true
            throw new Error("Bot detected");
        }

        if (verification.action !== "register") {
            // Prevents using a token from a different part of the site
            throw new Error("Action mismatch");
        }

        // Add user to mongoDb users collection
        const db = await connectToDatabase();

        let user = await db
            .collection<UserDoc>("users")
            .findOne({ name: data.name });

        if (user) {
            throw new Error(`User "${data.name}" already registered!`);
        }

        user = await db
            .collection<UserDoc>("users")
            .findOne({ email: data.email });

        if (user) {
            throw new Error(`Email "${data.email}" already registered!`);
        }

        const hashData = hashPassword(data.password);

        const { insertedId } = await db.collection<Omit<UserDoc, '_id'>>("users")
            .insertOne({
                name: data.name,
                email: data.email,
                ...hashData,
            });

        // Create session
        const session = await getAppSession();
        session.sub = insertedId.toString();
        session.email = data.email;
        session.name = data.name;
        await session.save();
    });

export const logoutFn = createServerFn({ method: "POST" }).handler(async () => {
    const session = await getAppSession();
    await session.destroy();
});

const checkPassword = (password: string, hash: string, salt: string) =>
    crypto.pbkdf2Sync(password, salt, 1000, 64, "sha1").toString("hex") === hash;

const hashPassword = (password: string) => {
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.pbkdf2Sync(password, salt, 1000, 64, "sha1").toString("hex");
    return { salt, hash };
};
