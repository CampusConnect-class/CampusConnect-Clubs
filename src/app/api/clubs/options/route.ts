import { NextResponse } from "next/server";
import { CLUB_CAMPUSES, CLUB_CATEGORIES } from "@/lib/club-constants";
import { apiError } from "@/lib/clubs";
import { connectToDatabase } from "@/lib/database";
import Club from "@/lib/models/club";

export async function GET() {
  try {
    await connectToDatabase();
    const publishedFilter = { status: "published" };
    const [categories, departments, campuses] = await Promise.all([
      Club.distinct("category", publishedFilter),
      Club.distinct("department", publishedFilter),
      Club.distinct("campus", publishedFilter),
    ]);
    const allowedCampuses = new Set<string>(CLUB_CAMPUSES);
    const campusOptions = new Set<string>(CLUB_CAMPUSES);
    for (const campus of campuses) {
      if (campus === "North") {
        campusOptions.add("Main");
      } else if (allowedCampuses.has(campus)) {
        campusOptions.add(campus);
      }
    }

    return NextResponse.json(
      {
        options: {
          categories: [
            ...new Set([...CLUB_CATEGORIES, ...categories.filter(Boolean)]),
          ].sort((a, b) => a.localeCompare(b)),
          departments: [...new Set(departments.filter(Boolean))].sort((a, b) =>
            a.localeCompare(b),
          ),
          campuses: [...campusOptions].sort((a, b) => a.localeCompare(b)),
        },
      },
      { status: 200 },
    );
  } catch {
    return apiError(
      500,
      "INTERNAL_ERROR",
      "Unable to load club filter options.",
    );
  }
}
