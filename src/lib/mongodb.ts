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

function cleanMongoUri(value: string) {
  let uri = value.trim();
  if (
    (uri.startsWith('"') && uri.endsWith('"')) ||
    (uri.startsWith("'") && uri.endsWith("'"))
  ) {
    uri = uri.slice(1, -1).trim();
  }
  return uri;
}

export function getMongoUri() {
  return cleanMongoUri(process.env.MONGODB_URI || "");
}

export function getMongoErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown database error";

  if (message.includes("MONGODB_URI_MISSING")) {
    return "MONGODB_URI غير موجود على السيرفر";
  }
  if (/bad auth|authentication failed/i.test(message)) {
    return "بيانات الدخول لـ MongoDB غير صحيحة";
  }
  if (/ENOTFOUND|querySrv|EREFUSED|Invalid scheme/i.test(message)) {
    return "رابط MongoDB غير صحيح";
  }
  if (/timed out|Server selection/i.test(message)) {
    return "MongoDB رفض الاتصال. اسمح بالدخول من أي IP في Atlas";
  }

  return "تعذر الاتصال بقاعدة البيانات";
}

export async function connectDB() {
  const uri = getMongoUri();
  if (!uri) {
    throw new Error("MONGODB_URI_MISSING");
  }

  if (cache.conn) return cache.conn;

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 8000,
        maxPoolSize: 1,
      })
      .catch((error) => {
        cache.promise = null;
        throw error;
      });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}
