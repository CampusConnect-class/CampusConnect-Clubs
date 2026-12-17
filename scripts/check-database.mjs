import nextEnv from "@next/env";
import mongoose from "mongoose";

nextEnv.loadEnvConfig(process.cwd());

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error("MongoDB check failed: MONGODB_URI is not configured.");
  process.exitCode = 1;
} else {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    await mongoose.connection.db.admin().ping();
    console.log("MongoDB connection successful.");
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(
      `MongoDB connection failed (${errorName}). Check the URI, credentials, and network access.`,
    );
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
