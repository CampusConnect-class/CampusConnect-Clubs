
import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { auth } from "@/auth";
import { requireRole } from "./authorization";

jest.mock("@/auth", () => ({
  auth: jest.fn(),
}));

const mockAuth = jest.mocked(auth);

describe("requireRole", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns 401 when the user is not logged in", async () => {
    mockAuth.mockResolvedValue(null);

    const result = await requireRole(["student"]);

    expect(result.status).toBe(401);
    expect(result.authorized).toBe(false);
  });

  it("returns 403 when the user has the wrong role", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "1", role: "student" },
    } as Awaited<ReturnType<typeof auth>>);

    const result = await requireRole(["club_officer"]);

    expect(result.status).toBe(403);
    expect(result.authorized).toBe(false);
  });

  it("returns 200 when the user has an allowed role", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "1", role: "club_officer" },
    } as Awaited<ReturnType<typeof auth>>);

    const result = await requireRole(["club_officer"]);

    expect(result.status).toBe(200);
    expect(result.authorized).toBe(true);
  });
});
