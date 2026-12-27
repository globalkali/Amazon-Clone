import mongoose from "mongoose";
import { isDemo } from "./demo";
import { setupDatabase } from "./setupDatabase";

// Pages and API routes are bundled separately, so they share one connection through globalThis.
const cache = (globalThis.__amazonDb ||= { ready: null });

const open = async () => {
    try {
        if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is missing from .env.local");
        await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
        await setupDatabase();
        console.log("Connected to the database.");
    } catch (error) {
        cache.ready = null; // let the next request try again
        console.error("Database error:", error.message);
        throw Object.assign(new Error("The database is not available right now. Please try again."), { status: 503 });
    }
};

const connectDb = async () => {
    if (isDemo()) return;
    await (cache.ready ||= open());
};

// The connection is shared by every request, so it stays open.
const disconnectDb = async () => {};

const db = { connectDb, disconnectDb };
export default db;
