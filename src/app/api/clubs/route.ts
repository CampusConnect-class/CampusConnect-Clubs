import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/database";
import {
  apiError,
  buildPublicClubsFilter,
  serializePublicClub,
  validateCreateClubInput,
  type ClubDocumentLike,
} from "@/lib/clubs";
import Club from "@/lib/models/club";

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const filter = buildPublicClubsFilter(request.nextUrl.searchParams);
    const docs = (await Club.find(filter)
      .sort({ createdAt: -1 })
      .lean()) as unknown as ClubDocumentLike[];

    return NextResponse.json(
      { clubs: docs.map(serializePublicClub) },
      { status: 200 },
    );
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Unable to load clubs.");
  }
}

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return apiError(401, "UNAUTHORIZED", "Authentication required.");
  }

  if (session.user.role !== "club_officer") {
    return apiError(
      403,
      "FORBIDDEN",
      "Only club officers can create clubs.",
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  const validation = validateCreateClubInput(body);
  if (!validation.ok) {
    return apiError(400, "VALIDATION_ERROR", validation.message);
  }

  try {
    await connectToDatabase();
    const created = (await Club.create({
      ...validation.data,
      status: "draft",
      ownerId: session.user.id,
    })) as unknown as ClubDocumentLike;

    return NextResponse.json(
      { club: serializePublicClub(created) },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return apiError(400, "VALIDATION_ERROR", "Invalid club profile data.");
    }
    return apiError(500, "INTERNAL_ERROR", "Unable to create club.");
  }
}
