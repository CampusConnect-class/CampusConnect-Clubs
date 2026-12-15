// Shared Mongoose connection helper for Next.js
// Usage:
//   import { connectToDatabase } from "@/lib/database";
//   await connectToDatabase();
//
// Cache the in-flight connection on the Mongoose singleton so concurrent
// requests and Next.js hot reloads reuse one connection.
import mongoose from "mongoose";

type CachedMongoose = typeof mongoose & {
  _cachedConnectionPromise?: Promise<mongoose.Mongoose>;
  _cachedConnectionUri?: string;
};

const cachedMongoose = mongoose as CachedMongoose;

export async function connectToDatabase(): Promise<mongoose.Mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error(
      "MONGODB_URI is not configured. Set it in your environment (e.g. .env.local) before connecting to MongoDB."
    );
  }

  if (
    cachedMongoose._cachedConnectionPromise &&
    cachedMongoose._cachedConnectionUri !== uri
  ) {
    throw new Error(
      "MONGODB_URI changed after the database connection started. Restart the server to connect to the new database."
    );
  }

  if (!cachedMongoose._cachedConnectionPromise) {
    cachedMongoose._cachedConnectionUri = uri;
    cachedMongoose._cachedConnectionPromise = mongoose.connect(uri).catch((error: unknown) => {
      cachedMongoose._cachedConnectionPromise = undefined;
      cachedMongoose._cachedConnectionUri = undefined;
      throw error;
    });
  }

  return cachedMongoose._cachedConnectionPromise;
}

export default mongoose;

