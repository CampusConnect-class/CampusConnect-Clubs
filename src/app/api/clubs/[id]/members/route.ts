import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { apiError } from "@/lib/clubs";
import { connectToDatabase } from "@/lib/database";
import Club from "@/lib/models/club";
import MembershipModel from "@/lib/models/membership";
import type { ClubMember } from "@/types/membership";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const authResult = await requireRole(["club_officer"]);
  if (!authResult.authorized) {
    return authResult.status === 401
      ? apiError(401, "UNAUTHORIZED", "Authentication required.")
      : apiError(403, "FORBIDDEN", "Only club officers can view club members.");
  }

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return apiError(404, "NOT_FOUND", "Club not found.");
  }

  try {
    await connectToDatabase();

    const club = (await Club.findById(id).lean()) as {
      ownerId: { toString(): string };
    } | null;

    if (!club) {
      return apiError(404, "NOT_FOUND", "Club not found.");
    }

    if (club.ownerId.toString() !== authResult.user.id) {
      return apiError(
        403,
        "FORBIDDEN",
        "You can only view members for clubs you own.",
      );
    }

    const docs = (await MembershipModel.find({
      clubId: id,
      status: "approved",
    })
      .populate("userId", "name")
      .sort({ respondedAt: -1 })
      .lean()) as unknown as Array<{
      userId: { _id: { toString(): string }; name?: string } | null;
      respondedAt?: Date | string | null;
      requestedAt: Date | string;
    }>;

    const members: ClubMember[] = docs
      .filter((doc) => doc.userId !== null)
      .map((doc) => {
        const joinedSource = doc.respondedAt ?? doc.requestedAt;
        return {
          id: doc.userId!._id.toString(),
          name: doc.userId!.name ?? "",
          joinedAt:
            joinedSource instanceof Date
              ? joinedSource.toISOString()
              : new Date(joinedSource).toISOString(),
        };
      });

    return NextResponse.json({ members }, { status: 200 });
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Unable to load club members.");
  }
}
