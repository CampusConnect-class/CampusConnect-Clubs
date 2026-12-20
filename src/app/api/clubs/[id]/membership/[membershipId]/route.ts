import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { apiError } from "@/lib/clubs";
import { connectToDatabase } from "@/lib/database";
import {
  canReviewMembership,
  serializeMembership,
  validateReviewStatus,
} from "@/lib/membership-contract";
import Club from "@/lib/models/club";
import MembershipModel from "@/lib/models/membership";

/** Approves or rejects a pending membership request for a club owned by the current officer. */
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string; membershipId: string }> },
) {
  const authResult = await requireRole(["club_officer"]);
  if (!authResult.authorized) {
    return authResult.status === 401
      ? apiError(401, "UNAUTHORIZED", "Authentication required.")
      : apiError(
          403,
          "FORBIDDEN",
          "Only club officers can review membership requests.",
        );
  }

  const { id, membershipId } = await context.params;
  if (
    !mongoose.Types.ObjectId.isValid(id) ||
    !mongoose.Types.ObjectId.isValid(membershipId)
  ) {
    return apiError(404, "NOT_FOUND", "Membership request not found.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return apiError(400, "INVALID_JSON", "Request body must be valid JSON.");
  }

  const validation = validateReviewStatus(body);
  if (!validation.ok) {
    return apiError(400, "VALIDATION_ERROR", validation.message);
  }

  try {
    await connectToDatabase();

    const club = (await Club.findById(id).lean()) as {
      _id: { toString(): string };
      name: string;
      ownerId: { toString(): string };
    } | null;

    if (!club) {
      return apiError(404, "NOT_FOUND", "Club not found.");
    }

    if (club.ownerId.toString() !== authResult.user.id) {
      return apiError(
        403,
        "FORBIDDEN",
        "You can only review membership requests for clubs you own.",
      );
    }

    const membership = await MembershipModel.findOne({
      _id: membershipId,
      clubId: id,
    });

    if (!membership) {
      return apiError(404, "NOT_FOUND", "Membership request not found.");
    }

    if (!canReviewMembership(membership.status, validation.status)) {
      return apiError(
        409,
        "CONFLICT",
        "Only pending membership requests can be reviewed.",
      );
    }

    membership.status = validation.status;
    membership.respondedAt = new Date();
    await membership.save();

    return NextResponse.json(
      { membership: serializeMembership(membership, club.name) },
      { status: 200 },
    );
  } catch {
    return apiError(
      500,
      "INTERNAL_ERROR",
      "Unable to review membership request.",
    );
  }
}
