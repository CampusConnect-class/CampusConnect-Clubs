import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { apiError, serializePublicClub, type ClubDocumentLike } from "@/lib/clubs";
import { connectToDatabase } from "@/lib/database";
import Club from "@/lib/models/club";
import type { ClubStatus } from "@/lib/club-constants";

type StatusUpdate = "published" | "archived";

function isStatusUpdate(value: unknown): value is StatusUpdate {
  return value === "published" || value === "archived";
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authResult = await requireRole(["club_officer"]);
  if (!authResult.authorized) {
    return authResult.status === 401
      ? apiError(401, "UNAUTHORIZED", "Authentication required.")
      : apiError(403, "FORBIDDEN", "Only club officers can change club status.");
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

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return apiError(400, "VALIDATION_ERROR", "Request body must be a JSON object.");
  }

  const targetStatus = (body as { status?: unknown }).status;
  if (!isStatusUpdate(targetStatus)) {
    return apiError(
      400,
      "VALIDATION_ERROR",
      'Status must be either "published" or "archived".',
    );
  }

  try {
    await connectToDatabase();
    const club = (await Club.findById(id).lean()) as
      | (ClubDocumentLike & { ownerId?: unknown })
      | null;

    if (!club) {
      return apiError(404, "NOT_FOUND", "Club not found.");
    }

    const ownerId =
      typeof club.ownerId === "string"
        ? club.ownerId
        : club.ownerId
          ? String(club.ownerId)
          : "";

    if (ownerId !== authResult.user.id) {
      return apiError(
        403,
        "FORBIDDEN",
        "Only the owning club officer can change this club's status.",
      );
    }

    const currentStatus: ClubStatus =
      targetStatus === "published" ? "draft" : "published";
    if (club.status !== currentStatus) {
      return apiError(
        409,
        "CONFLICT",
        `A club can only be ${targetStatus} from the ${currentStatus} state.`,
      );
    }

    const updated = (await Club.findOneAndUpdate(
      { _id: id, ownerId: authResult.user.id, status: currentStatus },
      { $set: { status: targetStatus } },
      { new: true, runValidators: true },
    ).lean()) as unknown as ClubDocumentLike | null;

    if (!updated) {
      return apiError(
        409,
        "CONFLICT",
        "The club status changed before this update could be applied.",
      );
    }

    return NextResponse.json(
      { club: serializePublicClub(updated) },
      { status: 200 },
    );
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Unable to update club status.");
  }
}
