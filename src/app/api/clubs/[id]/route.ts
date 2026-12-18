import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/database";
import {
  apiError,
  serializePublicClub,
  type ClubDocumentLike,
} from "@/lib/clubs";
import Club from "@/lib/models/club";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return apiError(404, "NOT_FOUND", "Club not found.");
  }

  try {
    await connectToDatabase();
    const doc = (await Club.findOne({
      _id: id,
      status: "published",
    }).lean()) as unknown as ClubDocumentLike | null;

    if (!doc) {
      return apiError(404, "NOT_FOUND", "Club not found.");
    }

    return NextResponse.json(
      { club: serializePublicClub(doc) },
      { status: 200 },
    );
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Unable to load club.");
  }
}
