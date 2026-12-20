import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/database";
import {
  apiError,
  serializePublicClub,
  validateUpdateClubInput,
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

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return apiError(401, "UNAUTHORIZED", "Authentication required.");
  }

  if (session.user.role !== "club_officer") {
    return apiError(
      403,
      "FORBIDDEN",
      "Only club officers can edit clubs.",
    );
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return apiError(404, "NOT_FOUND", "Club not found.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  const validation = validateUpdateClubInput(body);
  if (!validation.ok) {
    return apiError(400, "VALIDATION_ERROR", validation.message);
  }

  try {
    await connectToDatabase();
    const doc = (await Club.findOne({ _id: id }).lean()) as
      | ClubDocumentLike
      | null;

    if (!doc) {
      return apiError(404, "NOT_FOUND", "Club not found.");
    }

    const ownerId =
      typeof doc.ownerId === "string"
        ? doc.ownerId
        : doc.ownerId && typeof doc.ownerId === "object" && "toString" in doc.ownerId
          ? String(doc.ownerId)
          : "";

    if (ownerId !== session.user.id) {
      return apiError(
        403,
        "FORBIDDEN",
        "Only the owning club officer can edit this club.",
      );
    }

    const updated = (await Club.findOneAndUpdate(
      { _id: id, ownerId: session.user.id },
      { $set: validation.data },
      { new: true, runValidators: true },
    ).lean()) as unknown as ClubDocumentLike | null;

    if (!updated) {
      return apiError(404, "NOT_FOUND", "Club not found.");
    }

    return NextResponse.json(
      { club: serializePublicClub(updated) },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof mongoose.Error.ValidationError) {
      return apiError(400, "VALIDATION_ERROR", "Invalid club profile data.");
    }
    return apiError(500, "INTERNAL_ERROR", "Unable to update club.");
  }
}
