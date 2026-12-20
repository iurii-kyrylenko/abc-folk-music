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
        session.sub = user._id.toString(),
        session.email = user.email;
        session.name = user.name;
        await session.save();

        return data.redirectTo;
    });

export const logoutFn = createServerFn({ method: "POST" }).handler(async () => {
    const session = await getAppSession();
    await session.destroy();
});

const checkPassword = (password: string, hash: string, salt: string) =>
    crypto.pbkdf2Sync(password, salt, 1000, 64, "sha1").toString("hex") === hash;
