import nextEnv from "@next/env";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

nextEnv.loadEnvConfig(process.cwd());

const uri = process.env.MONGODB_URI;
const name = process.env.SEED_CLUB_OFFICER_NAME?.trim();
const email = process.env.SEED_CLUB_OFFICER_EMAIL?.trim().toLowerCase();
const password = process.env.SEED_CLUB_OFFICER_PASSWORD;

if (!uri) {
  console.error("Club officer provisioning failed: MONGODB_URI is not configured.");
  process.exitCode = 1;
} else if (!name || !email || !password) {
  console.error(
    "Club officer provisioning failed: set SEED_CLUB_OFFICER_NAME, SEED_CLUB_OFFICER_EMAIL, and SEED_CLUB_OFFICER_PASSWORD in .env.local.",
  );
  process.exitCode = 1;
} else {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });

    const usersCollection = mongoose.connection.collection("users");
    const passwordHash = await bcrypt.hash(password, 12);
    const now = new Date();

    const result = await usersCollection.updateOne(
      { email },
      {
        $set: {
          name,
          email,
          passwordHash,
          role: "club_officer",
          updatedAt: now,
        },
        $setOnInsert: {
          createdAt: now,
        },
      },
      { upsert: true },
    );

    const action =
      result.upsertedCount > 0
        ? "created"
        : result.modifiedCount > 0
          ? "updated"
          : "confirmed";
    console.log(`Club officer ${action}: ${email}`);
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(
      `Club officer provisioning failed (${errorName}). Check the URI, credentials, and network access.`,
    );
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
