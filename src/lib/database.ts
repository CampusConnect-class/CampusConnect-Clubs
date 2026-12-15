// Shared Mongoose connection helper for Next.js
// Usage:
//   import { connectToDatabase } from "@/lib/database";
//   await connectToDatabase();
//
// The connection is cached at module level to avoid creating duplicate
// connections when hot-reloading during development in Next.js.
import mongoose from "mongoose";

type CachedMongoose = typeof mongoose & {
  _cachedMongoose?: mongoose.Mongoose | null;
  _cachedConnectionUri?: string | null;
};

const cachedMongoose = mongoose as CachedMongoose;

export async function connectToDatabase(connectionString?: string): Promise<mongoose.Mongoose> {
  const uri = connectionString ?? process.env.MONGODB_URI;

  if (!uri) {
    throw new Error(
      "MONGODB_URI is not configured. Set it in your environment (e.g. .env.local) before connecting to MongoDB."
    );
  }

  // If we already have an established or connecting state, reuse it to
  // prevent duplicate connections across Next.js route handlers.
  if (cachedMongoose._cachedMongoose && cachedMongoose._cachedConnectionUri === uri) {
    return cachedMongoose._cachedMongoose;
  }

  cachedMongoose._cachedMongoose = null;
  cachedMongoose._cachedConnectionUri = uri;

  try {
    const conn = await mongoose.connect(uri);
    cachedMongoose._cachedMongoose = conn;
    console.log("[mongo] connection established");
    return conn;
  } catch (error) {
    cachedMongoose._cachedMongoose = null;
    console.error("[mongo] connection failed", error);
    throw error;
  }
}

export default mongoose;

