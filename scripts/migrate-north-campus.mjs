import nextEnv from "@next/env";
import mongoose from "mongoose";

nextEnv.loadEnvConfig(process.cwd());

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error("Campus migration failed: MONGODB_URI is not configured.");
  process.exitCode = 1;
} else {
  try {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });

    const clubs = mongoose.connection.collection("clubs");
    const northCampus = { campus: /^\s*north\s*$/i };
    const count = await clubs.countDocuments(northCampus);
    console.log(`North-campus clubs found: ${count}`);

    if (process.argv.includes("--apply")) {
      const result = await clubs.updateMany(northCampus, {
        $set: { campus: "Main" },
      });
      console.log(`Clubs updated to Main campus: ${result.modifiedCount}`);
    } else {
      console.log("Preview only. Pass --apply to update these clubs.");
    }
  } catch (error) {
    const errorName = error instanceof Error ? error.name : "UnknownError";
    console.error(
      `Campus migration failed (${errorName}). Check the database connection and permissions.`,
    );
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
