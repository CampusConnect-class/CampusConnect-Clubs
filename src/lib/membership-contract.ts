import type { Membership, MembershipStatus } from "@/types/membership";

const RESUBMITTABLE_STATUSES: ReadonlySet<MembershipStatus> = new Set([
  "rejected",
  "withdrawn",
  "left",
]);

export interface MembershipDocumentLike {
  _id: { toString(): string } | string;
  clubId:
    | { toString(): string }
    | { _id: { toString(): string }; name?: string }
    | string;
  status: MembershipStatus;
  requestedAt: Date | string;
  respondedAt?: Date | string | null;
}

/** Returns true if a student can submit (or resubmit) a membership request. */
export function canRequestMembership(
  currentStatus: MembershipStatus | null,
): boolean {
  if (currentStatus === null) {
    return true;
  }

  return RESUBMITTABLE_STATUSES.has(currentStatus);
}

/** Serializes a Membership document into the public API response shape. */
export function serializeMembership(
  doc: MembershipDocumentLike,
  clubName: string,
): Membership {
  const clubId =
    typeof doc.clubId === "string"
      ? doc.clubId
      : "_id" in doc.clubId
        ? doc.clubId._id.toString()
        : doc.clubId.toString();

  return {
    id: typeof doc._id === "string" ? doc._id : doc._id.toString(),
    clubId,
    clubName,
    status: doc.status,
    requestedAt:
      doc.requestedAt instanceof Date
        ? doc.requestedAt.toISOString()
        : new Date(doc.requestedAt).toISOString(),
    respondedAt: doc.respondedAt
      ? doc.respondedAt instanceof Date
        ? doc.respondedAt.toISOString()
        : new Date(doc.respondedAt).toISOString()
      : null,
  };
}
