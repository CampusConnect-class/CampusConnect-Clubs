import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { apiError } from "@/lib/clubs";
import { connectToDatabase } from "@/lib/database";
import {
  canRequestMembership,
  getWithdrawOrLeaveTarget,
  serializeMembership,
  validateMembershipRequest,
} from "@/lib/membership-contract";
import Club from "@/lib/models/club";
import MembershipModel from "@/lib/models/membership";

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

/** Submits or resubmits a student membership request for a published club. */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authResult = await requireRole(["student"]);
  if (!authResult.authorized) {
    return authResult.status === 401
      ? apiError(401, "UNAUTHORIZED", "Authentication required.")
      : apiError(403, "FORBIDDEN", "Only students can request membership.");
  }

  let rawBody: unknown = {};
  if (request.body && typeof request.json === "function") {
    try {
      rawBody = await request.json();
    } catch {
      return apiError(400, "INVALID_JSON", "Request body must be valid JSON.");
    }
  }
  const validation = validateMembershipRequest(rawBody);
  if (!validation.ok) {
    return apiError(400, "VALIDATION_ERROR", validation.message);
  }
  const { reason } = validation.data;

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return apiError(404, "NOT_FOUND", "Club not found.");
  }

  try {
    await connectToDatabase();

    const club = (await Club.findOne({ _id: id, status: "published" }).lean()) as {
      _id: { toString(): string };
      name: string;
    } | null;

    if (!club) {
      return apiError(404, "NOT_FOUND", "Published club not found.");
    }

    const existing = await MembershipModel.findOne({
      userId: authResult.user.id,
      clubId: id,
    });

    if (existing) {
      if (!canRequestMembership(existing.status)) {
        return apiError(
          409,
          "CONFLICT",
          "You already have an active or pending membership for this club.",
        );
      }

      existing.status = "pending";
      existing.reason = reason;
      existing.requestedAt = new Date();
      existing.respondedAt = null;
      await existing.save();

      return NextResponse.json(
        { membership: serializeMembership(existing, club.name) },
        { status: 201 },
      );
    }

    const created = await MembershipModel.create({
      userId: authResult.user.id,
      clubId: id,
      status: "pending",
      reason,
      requestedAt: new Date(),
      respondedAt: null,
    });

    return NextResponse.json(
      { membership: serializeMembership(created, club.name) },
      { status: 201 },
    );
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      return apiError(
        409,
        "CONFLICT",
        "You already have a membership record for this club.",
      );
    }

    return apiError(
      500,
      "INTERNAL_ERROR",
      "Unable to submit membership request.",
    );
  }
}

/** Withdraws a pending request or leaves an approved membership for the current student. */
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authResult = await requireRole(["student"]);
  if (!authResult.authorized) {
    return authResult.status === 401
      ? apiError(401, "UNAUTHORIZED", "Authentication required.")
      : apiError(403, "FORBIDDEN", "Only students can update their membership.");
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return apiError(404, "NOT_FOUND", "Membership not found.");
  }

  try {
    await connectToDatabase();

    const existing = await MembershipModel.findOne({
      userId: authResult.user.id,
      clubId: id,
    });

    if (!existing) {
      return apiError(404, "NOT_FOUND", "Membership not found.");
    }

    const nextStatus = getWithdrawOrLeaveTarget(existing.status);
    if (!nextStatus) {
      return apiError(
        409,
        "CONFLICT",
        "Only pending requests or approved memberships can be withdrawn or left.",
      );
    }

    const club = (await Club.findById(id).lean()) as { name?: string } | null;

    existing.status = nextStatus;
    existing.respondedAt = new Date();
    await existing.save();

    return NextResponse.json(
      { membership: serializeMembership(existing, club?.name ?? "") },
      { status: 200 },
    );
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Unable to update membership.");
  }
}
