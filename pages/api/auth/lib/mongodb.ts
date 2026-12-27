import { MongoClient } from "mongodb";

// Only used to store Google/GitHub accounts. One client is shared across reloads.
const getMongoClient = (): Promise<MongoClient> => {
    const shared = globalThis as any;
    shared.__amazonMongoClient ||= new MongoClient(process.env.MONGODB_URI || "").connect();
    return shared.__amazonMongoClient;
};

export default getMongoClient;
