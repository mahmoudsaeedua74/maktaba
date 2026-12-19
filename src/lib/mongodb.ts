import mongoose from "mongoose";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
};

const globalForMongo = globalThis as typeof globalThis & {
  mongooseCache?: MongooseCache;
};

const cache: MongooseCache = globalForMongo.mongooseCache ?? {
  conn: null,
  promise: null,
};

globalForMongo.mongooseCache = cache;

export function getMongoUri() {
  return process.env.MONGODB_URI?.trim() || "";
}

export async function connectDB() {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error("MONGODB_URI_MISSING");
  }

  if (cache.conn) return cache.conn;

  if (!cache.promise) {
    cache.promise = mongoose.connect(uri, { bufferCommands: false });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}
