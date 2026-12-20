import {
  canRequestMembership,
  canReviewMembership,
  getWithdrawOrLeaveTarget,
  validateReviewStatus,
} from "./membership-contract";
import { MEMBERSHIP_STATUSES } from "@/types/membership";

describe("membership state transition rules", () => {
  it("prevents duplicate requests when pending or approved", () => {
    expect(canRequestMembership("pending")).toBe(false);
    expect(canRequestMembership("approved")).toBe(false);
  });

  it("allows initial requests and resubmission after rejected, withdrawn, or left", () => {
    expect(canRequestMembership(null)).toBe(true);
    expect(canRequestMembership("rejected")).toBe(true);
    expect(canRequestMembership("withdrawn")).toBe(true);
    expect(canRequestMembership("left")).toBe(true);
  });

  it("maps student withdrawal and leave transitions only from pending or approved", () => {
    expect(getWithdrawOrLeaveTarget("pending")).toBe("withdrawn");
    expect(getWithdrawOrLeaveTarget("approved")).toBe("left");
    expect(getWithdrawOrLeaveTarget("rejected")).toBeNull();
    expect(getWithdrawOrLeaveTarget("withdrawn")).toBeNull();
    expect(getWithdrawOrLeaveTarget("left")).toBeNull();
  });

  it("allows officer review only for pending requests with approved/rejected status", () => {
    expect(validateReviewStatus({ status: "approved" })).toEqual({
      ok: true,
      status: "approved",
    });
    expect(validateReviewStatus({ status: "rejected" })).toEqual({
      ok: true,
      status: "rejected",
    });
    expect(validateReviewStatus({ status: "pending" }).ok).toBe(false);

    expect(canReviewMembership("pending", "approved")).toBe(true);
    expect(canReviewMembership("pending", "rejected")).toBe(true);
    for (const status of MEMBERSHIP_STATUSES) {
      if (status === "pending") continue;
      expect(canReviewMembership(status, "approved")).toBe(false);
      expect(canReviewMembership(status, "rejected")).toBe(false);
    }
  });
});
