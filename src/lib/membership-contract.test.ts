import {
  canRequestMembership,
  canReviewMembership,
  getWithdrawOrLeaveTarget,
  validateReviewStatus,
} from "./membership-contract";
import { MEMBERSHIP_STATUSES, type Membership } from "@/types/membership";

describe("membership contract rules", () => {
  describe("canRequestMembership", () => {
    it("allows an initial request when no membership record exists", () => {
      expect(canRequestMembership(null)).toBe(true);
    });

    it("rejects duplicate requests while pending or approved (409)", () => {
      expect(canRequestMembership("pending")).toBe(false);
      expect(canRequestMembership("approved")).toBe(false);
    });

    it("allows resubmitting after rejected, withdrawn, or left", () => {
      expect(canRequestMembership("rejected")).toBe(true);
      expect(canRequestMembership("withdrawn")).toBe(true);
      expect(canRequestMembership("left")).toBe(true);
    });
  });

  describe("validateReviewStatus", () => {
    it("accepts approved and rejected review statuses", () => {
      expect(validateReviewStatus({ status: "approved" })).toEqual({
        ok: true,
        status: "approved",
      });
      expect(validateReviewStatus({ status: "rejected" })).toEqual({
        ok: true,
        status: "rejected",
      });
    });

    it("rejects non-object payloads and invalid statuses", () => {
      expect(validateReviewStatus(null).ok).toBe(false);
      expect(validateReviewStatus([]).ok).toBe(false);
      expect(validateReviewStatus({ status: "pending" }).ok).toBe(false);
      expect(validateReviewStatus({ status: "withdrawn" }).ok).toBe(false);
    });
  });

  describe("canReviewMembership", () => {
    it("allows approving or rejecting only pending requests", () => {
      expect(canReviewMembership("pending", "approved")).toBe(true);
      expect(canReviewMembership("pending", "rejected")).toBe(true);
    });

    it("rejects reviewing non-pending memberships", () => {
      for (const status of MEMBERSHIP_STATUSES) {
        if (status === "pending") continue;
        expect(canReviewMembership(status, "approved")).toBe(false);
        expect(canReviewMembership(status, "rejected")).toBe(false);
      }
    });
  });

  describe("getWithdrawOrLeaveTarget", () => {
    it("transitions pending to withdrawn and approved to left", () => {
      expect(getWithdrawOrLeaveTarget("pending")).toBe("withdrawn");
      expect(getWithdrawOrLeaveTarget("approved")).toBe("left");
    });

    it("returns null for terminal or inactive states (409)", () => {
      expect(getWithdrawOrLeaveTarget("rejected")).toBeNull();
      expect(getWithdrawOrLeaveTarget("withdrawn")).toBeNull();
      expect(getWithdrawOrLeaveTarget("left")).toBeNull();
    });
  });

  describe("Membership response shape", () => {
    it("matches the API contract fields", () => {
      const sample: Membership = {
        id: "membership-1",
        clubId: "club-1",
        clubName: "Robotics Club",
        status: "pending",
        requestedAt: "2026-01-01T10:00:00.000Z",
        respondedAt: null,
      };

      expect(sample.respondedAt).toBeNull();
      expect(MEMBERSHIP_STATUSES).toEqual([
        "pending",
        "approved",
        "rejected",
        "withdrawn",
        "left",
      ]);
    });
  });
});
