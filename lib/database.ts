import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

const globalWithMongoose = globalThis as typeof globalThis & {
  mongoose?: MongooseCache;
};

const cached: MongooseCache = globalWithMongoose.mongoose ?? {
  conn: null,
  promise: null,
};

export async function connectToDB() {
  if (!process.env.MONGODB_URI) {
    throw new Error(
      "Missing env variable 'MONGODB_URI' for database connection"
    );
  }

  if (cached.conn) {
    return cached.conn;
  }

  try {
    if (!cached.promise) {
      cached.promise = mongoose.connect(process.env.MONGODB_URI, {
        dbName: "final",
        serverSelectionTimeoutMS: 5000,
      });
    }

    cached.conn = await cached.promise;
    globalWithMongoose.mongoose = cached;

    return cached.conn;
  } catch (error) {
    // A rejected promise would be reused forever, so the next call retries.
    cached.promise = null;
    throw new Error("Error connecting to database", { cause: error });
  }
}
