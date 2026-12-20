const mockAuth = jest.fn();

jest.mock("../../auth", () => ({
  auth: () => mockAuth(),
}));

import { isUserRole, requireRole, requireUser } from "./authorization";

function mockSession(user: Record<string, unknown>) {
  mockAuth.mockResolvedValue({ user });
}

describe("isUserRole", () => {
  it("accepts only supported CampusConnect roles", () => {
    expect(isUserRole("student")).toBe(true);
    expect(isUserRole("club_officer")).toBe(true);
    expect(isUserRole("admin")).toBe(false);
    expect(isUserRole("")).toBe(false);
    expect(isUserRole(undefined)).toBe(false);
    expect(isUserRole(null)).toBe(false);
  });
});

describe("requireUser", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns 401 when the user is not logged in", async () => {
    mockAuth.mockResolvedValue(null);

    await expect(requireUser()).resolves.toEqual({
      authorized: false,
      status: 401,
      user: null,
    });
  });

  it("returns 401 when the session user is missing an id", async () => {
    mockSession({ role: "student" });

    await expect(requireUser()).resolves.toEqual({
      authorized: false,
      status: 401,
      user: null,
    });
  });

  it("returns 401 when the session user id is blank", async () => {
    mockSession({ id: "   ", role: "student" });

    await expect(requireUser()).resolves.toEqual({
      authorized: false,
      status: 401,
      user: null,
    });
  });

  it("returns 200 and the session user when authenticated", async () => {
    mockSession({ id: "user-1", role: "student", name: "Campus Student" });

    await expect(requireUser()).resolves.toEqual({
      authorized: true,
      status: 200,
      user: { id: "user-1", role: "student", name: "Campus Student" },
    });
  });
});

describe("requireRole", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns 401 when the user is not logged in", async () => {
    mockAuth.mockResolvedValue(null);

    const result = await requireRole(["student"]);

    expect(result).toEqual({
      authorized: false,
      status: 401,
      user: null,
    });
  });

  it("returns 401 when the session user is missing an id", async () => {
    mockSession({ role: "club_officer" });

    const result = await requireRole(["club_officer"]);

    expect(result).toEqual({
      authorized: false,
      status: 401,
      user: null,
    });
  });

  it("returns 403 when the session role is missing or unsupported", async () => {
    mockSession({ id: "user-1", role: "admin" });

    const unsupportedResult = await requireRole(["student", "club_officer"]);
    expect(unsupportedResult).toEqual({
      authorized: false,
      status: 403,
      user: null,
    });

    mockSession({ id: "user-1" });
    const missingRoleResult = await requireRole(["student"]);
    expect(missingRoleResult).toEqual({
      authorized: false,
      status: 403,
      user: null,
    });
  });

  it("returns 403 when a student requests club_officer access", async () => {
    mockSession({ id: "1", role: "student" });

    const result = await requireRole(["club_officer"]);

    expect(result).toEqual({
      authorized: false,
      status: 403,
      user: null,
    });
  });

  it("returns 403 when a club_officer requests student-only access", async () => {
    mockSession({ id: "2", role: "club_officer" });

    const result = await requireRole(["student"]);

    expect(result).toEqual({
      authorized: false,
      status: 403,
      user: null,
    });
  });

  it("returns 200 when a student has an allowed role", async () => {
    mockSession({ id: "1", role: "student" });

    const result = await requireRole(["student"]);

    expect(result).toEqual({
      authorized: true,
      status: 200,
      user: { id: "1", role: "student" },
    });
  });

  it("returns 200 when a club_officer has an allowed role", async () => {
    mockSession({ id: "2", role: "club_officer" });

    const result = await requireRole(["club_officer"]);

    expect(result).toEqual({
      authorized: true,
      status: 200,
      user: { id: "2", role: "club_officer" },
    });
  });

  it("returns 200 when the user matches any role in a multi-role list", async () => {
    mockSession({ id: "1", role: "student" });

    await expect(requireRole(["student", "club_officer"])).resolves.toEqual({
      authorized: true,
      status: 200,
      user: { id: "1", role: "student" },
    });

    mockSession({ id: "2", role: "club_officer" });

    await expect(requireRole(["student", "club_officer"])).resolves.toEqual({
      authorized: true,
      status: 200,
      user: { id: "2", role: "club_officer" },
    });
  });

  it("returns 403 when allowedRoles is empty", async () => {
    mockSession({ id: "1", role: "student" });

    await expect(requireRole([])).resolves.toEqual({
      authorized: false,
      status: 403,
      user: null,
    });
  });
});
