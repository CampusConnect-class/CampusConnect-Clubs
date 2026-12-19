import { loadEnvConfig } from "@next/env";
import mongoose from "mongoose";
import User from "../src/lib/models/user";
import { hashPassword } from "../src/lib/password";
import { connectToDatabase } from "../src/lib/database";

loadEnvConfig(process.cwd());
async function seedClubOfficer() {
 const name = process.env.SEED_CLUB_OFFICER_NAME?.trim();
const email = process.env.SEED_CLUB_OFFICER_EMAIL?.trim().toLowerCase();
const password = process.env.SEED_CLUB_OFFICER_PASSWORD;

  if (!name || !email || !password) {
    throw new Error(
      "Configure CLUB_OFFICER_SEED_NAME, CLUB_OFFICER_SEED_EMAIL, and CLUB_OFFICER_SEED_PASSWORD.",
    );
  }

  if (password.length < 12) {
    throw new Error("The seed password must be at least 12 characters.");
  }

  await connectToDatabase();

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    if (existingUser.role !== "club_officer") {
      throw new Error(
        "This email already belongs to a different user role. No changes made.",
      );
    }

    console.log("Club officer account already exists. No changes made.");
    return;
  }

  const passwordHash = await hashPassword(password);

  await User.create({
    name,
    email,
    passwordHash,
    role: "club_officer",
  });

  console.log("Club officer seed account created successfully.");
}

seedClubOfficer()
  .catch((error: unknown) => {
    const message =
      error instanceof Error ? error.message : "Unknown error";

    console.error(`Seed failed: ${message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });