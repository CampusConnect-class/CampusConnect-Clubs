import { describe, expect, it } from "vitest";
import { signSessionToken, verifySessionToken } from "./auth";

describe("Express JWT cookie auth helpers", () => {
  it("signs and verifies a valid AuthUser token", () => {
    const user = {
      id: "user-123",
      name: "Ada Student",
      email: "ada@campus.edu",
      role: "student" as const,
    };

    const token = signSessionToken(user);
    expect(verifySessionToken(token)).toEqual(user);
  });

  it("returns null for tampered or invalid tokens", () => {
    expect(verifySessionToken("not-a-jwt")).toBeNull();
  });
});
