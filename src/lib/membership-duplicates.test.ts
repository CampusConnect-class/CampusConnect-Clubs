import { canRequestMembership } from "./membership-contract";

describe("duplicate membership request prevention (CAMPUS-57)", () => {
  it("blocks duplicate requests when status is pending or approved", () => {
    expect(canRequestMembership("pending")).toBe(false);
    expect(canRequestMembership("approved")).toBe(false);
  });

  it("allows initial requests and resubmission after rejected, withdrawn, or left", () => {
    expect(canRequestMembership(null)).toBe(true);
    expect(canRequestMembership("rejected")).toBe(true);
    expect(canRequestMembership("withdrawn")).toBe(true);
    expect(canRequestMembership("left")).toBe(true);
  });
});
