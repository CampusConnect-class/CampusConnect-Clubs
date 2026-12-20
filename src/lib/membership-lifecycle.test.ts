import {
  canRequestMembership,
  canReviewMembership,
  getWithdrawOrLeaveTarget,
  serializeMembership,
  validateReviewStatus,
} from "./membership-contract";
import type { MembershipStatus } from "@/types/membership";

describe("membership lifecycle & edge cases (CAMPUS-61)", () => {
  it("enforces request -> withdraw -> resubmit -> approve -> leave -> resubmit lifecycle", () => {
    let status: MembershipStatus | null = null;

    expect(canRequestMembership(status)).toBe(true);
    status = "pending";

    // Duplicate request blocked while pending
    expect(canRequestMembership(status)).toBe(false);

    // Student withdraws pending request
    const withdrawTarget = getWithdrawOrLeaveTarget(status);
    expect(withdrawTarget).toBe("withdrawn");
    status = withdrawTarget!;

    // Cannot withdraw/leave again once withdrawn
    expect(getWithdrawOrLeaveTarget(status)).toBeNull();

    // Student can resubmit after withdrawal
    expect(canRequestMembership(status)).toBe(true);
    status = "pending";

    // Officer approves pending request
    const reviewValidation = validateReviewStatus({ status: "approved" });
    expect(reviewValidation).toEqual({ ok: true, status: "approved" });
    expect(canReviewMembership(status, "approved")).toBe(true);
    status = "approved";

    // Duplicate request blocked while approved; officer cannot re-review
    expect(canRequestMembership(status)).toBe(false);
    expect(canReviewMembership(status, "rejected")).toBe(false);

    // Student leaves approved club and can later rejoin
    const leaveTarget = getWithdrawOrLeaveTarget(status);
    expect(leaveTarget).toBe("left");
    status = leaveTarget!;
    expect(canRequestMembership(status)).toBe(true);
  });

  it("allows resubmission after officer rejection and blocks invalid review payloads", () => {
    expect(canReviewMembership("pending", "rejected")).toBe(true);
    expect(getWithdrawOrLeaveTarget("rejected")).toBeNull();
    expect(canRequestMembership("rejected")).toBe(true);

    expect(validateReviewStatus(null)).toEqual({
      ok: false,
      message: "Request body must be a JSON object.",
    });
    expect(validateReviewStatus({ status: "left" })).toEqual({
      ok: false,
      message: "Status must be either 'approved' or 'rejected'.",
    });
  });

  it("serializes populated and string clubId values with ISO timestamps", () => {
    const serialized = serializeMembership(
      {
        _id: { toString: () => "m-1" },
        clubId: { _id: { toString: () => "club-1" }, name: "Robotics Club" },
        status: "approved",
        requestedAt: new Date("2026-01-01T10:00:00.000Z"),
        respondedAt: "2026-01-02T12:00:00.000Z",
      },
      "Robotics Club",
    );

    expect(serialized).toEqual({
      id: "m-1",
      clubId: "club-1",
      clubName: "Robotics Club",
      status: "approved",
      requestedAt: "2026-01-01T10:00:00.000Z",
      respondedAt: "2026-01-02T12:00:00.000Z",
    });
  });
});
