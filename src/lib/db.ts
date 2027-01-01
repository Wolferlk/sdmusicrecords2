import { MongoClient, type Db } from 'mongodb';

// One connection is shared, also when the dev server reloads the code.
const store = globalThis as typeof globalThis & { _mongo?: Promise<MongoClient> };

export async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is not set');
  store._mongo ??= new MongoClient(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 10 }).connect().catch((e) => {
    store._mongo = undefined; // try again on the next request
    throw e;
  });
  return (await store._mongo).db(process.env.MONGODB_DB || 'sdmusic');
}
