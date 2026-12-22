import { getIronSession } from "iron-session";
import { getCookie, setCookie } from "@tanstack/react-start/server";

export interface SessionData {
    sub: string;
    email: string;
    name: string;
}

export function getAppSession() {
    const password = process.env.SESSION_SECRET;
    if (!password || password.length < 32) {
        throw new Error("SESSION_SECRET must be defined and at least 32 characters long");
    }

    return getIronSession<SessionData>(
        { read: getCookie, write: setCookie },
        {
            cookieName: "app-session",
            password,
            ttl: 7 * 24 * 60 * 60,
            cookieOptions: {
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                httpOnly: true,
                path: "/",
            },
        },
    );
}
