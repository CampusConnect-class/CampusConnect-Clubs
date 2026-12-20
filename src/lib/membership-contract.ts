import type {
  MembershipReviewStatus,
  MembershipStatus,
} from "@/types/membership";

const RESUBMITTABLE_STATUSES: ReadonlySet<MembershipStatus> = new Set([
  "rejected",
  "withdrawn",
  "left",
]);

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
