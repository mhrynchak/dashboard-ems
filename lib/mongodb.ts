import { Db, MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB || "dashboard_new";

const globalMongo = globalThis as typeof globalThis & {
  mongoClientPromise?: Promise<MongoClient>;
};

export async function getDatabase(): Promise<Db | null> {
  if (!uri) {
    return null;
  }

  if (!globalMongo.mongoClientPromise) {
    const client = new MongoClient(uri);
    globalMongo.mongoClientPromise = client.connect();
  }

  const client = await globalMongo.mongoClientPromise;
  return client.db(dbName);
}
