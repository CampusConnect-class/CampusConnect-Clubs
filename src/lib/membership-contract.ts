import type {
  Membership,
  MembershipReviewStatus,
  MembershipStatus,
} from "@/types/membership";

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
  reason?: string;
  requestedAt: Date | string;
  respondedAt?: Date | string | null;
}

export interface MembershipRequestInput {
  reason?: string;
}

export function validateMembershipRequest(
  raw: unknown,
):
  | { ok: true; data: MembershipRequestInput }
  | { ok: false; message: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, message: "Request body must be a JSON object." };
  }

  const reason = (raw as Record<string, unknown>).reason;
  if (reason === undefined || reason === null) {
    return { ok: true, data: {} };
  }
  if (typeof reason !== "string") {
    return { ok: false, message: "Reason must be a string." };
  }

  const trimmedReason = reason.trim();
  if (trimmedReason.length > 500) {
    return { ok: false, message: "Reason must be 500 characters or fewer." };
  }

  return {
    ok: true,
    data: trimmedReason ? { reason: trimmedReason } : {},
  };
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

/** Validates an officer review payload (`approved` or `rejected`). */
export function validateReviewStatus(
  raw: unknown,
): { ok: true; status: MembershipReviewStatus } | { ok: false; message: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, message: "Request body must be a JSON object." };
  }

  const status = (raw as Record<string, unknown>).status;
  if (status !== "approved" && status !== "rejected") {
    return {
      ok: false,
      message: "Status must be either 'approved' or 'rejected'.",
    };
  }

  return { ok: true, status };
}

/** Returns true only when an officer reviews a currently pending request. */
export function canReviewMembership(
  currentStatus: MembershipStatus,
  targetStatus: MembershipReviewStatus,
): boolean {
  return (
    currentStatus === "pending" &&
    (targetStatus === "approved" || targetStatus === "rejected")
  );
}

/** Maps DELETE /api/clubs/[id]/membership transitions, or null when invalid (409). */
export function getWithdrawOrLeaveTarget(
  currentStatus: MembershipStatus,
): "withdrawn" | "left" | null {
  if (currentStatus === "pending") {
    return "withdrawn";
  }
  if (currentStatus === "approved") {
    return "left";
  }
  return null;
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

  const membership: Membership = {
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

  if (doc.reason) {
    membership.reason = doc.reason;
  }

  return membership;
}
