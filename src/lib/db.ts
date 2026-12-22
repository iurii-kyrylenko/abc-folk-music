import { type Db, MongoClient } from "mongodb";

declare global {
    // eslint-disable-next-line no-var
    var __mongoClientPromise: Promise<MongoClient> | undefined;
    // eslint-disable-next-line no-var
    var __mongoIndexesPromise: Promise<void> | undefined;
}

async function getClient(): Promise<MongoClient> {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error("MONGODB_URI is not defined in environment variables");
    }

    if (!globalThis.__mongoClientPromise) {
        const client = new MongoClient(uri);
        globalThis.__mongoClientPromise = client.connect().catch((error) => {
            // Reset so subsequent requests can retry if the initial connect fails
            globalThis.__mongoClientPromise = undefined;
            throw new Error(
                `Failed to connect to database: ${error instanceof Error ? error.message : "Unknown error"}`,
            );
        });
    }

    return globalThis.__mongoClientPromise;
}

async function ensureIndexes(db: Db): Promise<void> {
    if (!globalThis.__mongoIndexesPromise) {
        const users = db.collection("users");
        globalThis.__mongoIndexesPromise = users
            .createIndexes([
                {
                    key: { name: 1 },
                    unique: true,
                    collation: { locale: "en", strength: 2 },
                },
                {
                    key: { email: 1 },
                    unique: true,
                    collation: { locale: "en", strength: 2 },
                },
            ])
            .then(() => undefined)
            .catch((error) => {
                globalThis.__mongoIndexesPromise = undefined;
                throw error;
            });
    }

    return globalThis.__mongoIndexesPromise;
}

export async function connectToDatabase(): Promise<Db> {
    const client = await getClient();
    const db = client.db();
    await ensureIndexes(db);
    return db;
}
