import { NextResponse } from "next/server";
import { requireRole } from "@/lib/auth/authorization";
import { apiError } from "@/lib/clubs";
import { connectToDatabase } from "@/lib/database";
import {
  serializeMembership,
  type MembershipDocumentLike,
} from "@/lib/membership-contract";
import MembershipModel from "@/lib/models/membership";

export async function GET() {
  const authResult = await requireRole(["student"]);
  if (!authResult.authorized) {
    return authResult.status === 401
      ? apiError(401, "UNAUTHORIZED", "Authentication required.")
      : apiError(403, "FORBIDDEN", "Only students can view My Clubs.");
  }

  try {
    await connectToDatabase();

    const docs = (await MembershipModel.find({ userId: authResult.user.id })
      .populate("clubId", "name")
      .sort({ requestedAt: -1 })
      .lean()) as unknown as Array<
      MembershipDocumentLike & {
        clubId: { _id: { toString(): string }; name?: string } | string;
      }
    >;

    const memberships = docs.map((doc) => {
      const clubName =
        typeof doc.clubId === "object" &&
        doc.clubId !== null &&
        "name" in doc.clubId &&
        typeof doc.clubId.name === "string"
          ? doc.clubId.name
          : "";

      return serializeMembership(doc, clubName);
    });

    return NextResponse.json({ memberships }, { status: 200 });
  } catch {
    return apiError(500, "INTERNAL_ERROR", "Unable to load memberships.");
  }
}
