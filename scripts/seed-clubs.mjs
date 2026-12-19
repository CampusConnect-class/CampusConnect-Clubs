import nextEnv from "@next/env";
import mongoose from "mongoose";
import { SEED_CLUBS } from "./seed-clubs-data.mjs";

nextEnv.loadEnvConfig(process.cwd());

const uri = process.env.MONGODB_URI;
const officerEmailEnv = process.env.SEED_CLUB_OFFICER_EMAIL?.trim().toLowerCase();

if (!uri) {
  console.error("Club seed failed: MONGODB_URI is not configured.");
  process.exitCode = 1;
} else {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });

    const usersCollection = mongoose.connection.collection("users");
    const clubsCollection = mongoose.connection.collection("clubs");

    const officerQuery = officerEmailEnv
      ? { email: officerEmailEnv, role: "club_officer" }
      : { role: "club_officer" };

    const officer = await usersCollection.findOne(officerQuery, {
      projection: { _id: 1, email: 1 },
    });

    if (!officer) {
      const target = officerEmailEnv
        ? `club_officer matching SEED_CLUB_OFFICER_EMAIL (${officerEmailEnv})`
        : "any club_officer user";
      console.error(
        `Club seed aborted: could not find ${target}. Provision a club officer account first (CAMPUS-30) or set SEED_CLUB_OFFICER_EMAIL in .env.local.`,
      );
      process.exitCode = 1;
    } else {
      let inserted = 0;
      let updated = 0;
      const now = new Date();

      for (const club of SEED_CLUBS) {
        const result = await clubsCollection.updateOne(
          { name: club.name },
          {
            $set: {
              description: club.description,
              category: club.category,
              department: club.department,
              campus: club.campus,
              contactDetails: club.contactDetails,
              membershipInfo: club.membershipInfo,
              status: club.status,
              updatedAt: now,
            },
            $setOnInsert: {
              name: club.name,
              ownerId: officer._id,
              createdAt: now,
            },
          },
          { upsert: true },
        );

        if (result.upsertedCount > 0) {
          inserted += 1;
        } else {
          updated += 1;
        }
      }

      const publishedCount = SEED_CLUBS.filter(
        (club) => club.status === "published",
      ).length;
      console.log(
        `Club seed complete: ${inserted} inserted, ${updated} updated (${SEED_CLUBS.length} total, ${publishedCount} published).`,
      );
    }
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(
      `Club seed failed (${errorName}). Check the URI, credentials, and network access.`,
    );
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
