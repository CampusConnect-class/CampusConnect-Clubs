jest.mock("mongoose", () => ({
  __esModule: true,
  default: {
    Types: {
      ObjectId: {
        isValid: (value: string) => /^[a-f0-9]{24}$/i.test(value),
      },
    },
  },
}));

jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn((body: unknown, init?: { status?: number }) => ({
      status: init?.status ?? 200,
      json: async () => body,
    })),
  },
}));

const mockRequireRole = jest.fn();
jest.mock("../../../../../lib/auth/authorization", () => ({
  requireRole: (...args: unknown[]) => mockRequireRole(...args),
}));

const mockConnectToDatabase = jest.fn();
jest.mock("../../../../../lib/database", () => ({
  connectToDatabase: () => mockConnectToDatabase(),
}));

const mockClubLean = jest.fn();
const mockClubFindOne = jest.fn<{ lean: typeof mockClubLean }, unknown[]>(
  () => ({ lean: mockClubLean }),
);
const mockClubFindById = jest.fn<{ lean: typeof mockClubLean }, unknown[]>(
  () => ({ lean: mockClubLean }),
);
jest.mock("../../../../../lib/models/club", () => ({
  __esModule: true,
  default: {
    findOne: (...args: unknown[]) => mockClubFindOne(...args),
    findById: (...args: unknown[]) => mockClubFindById(...args),
  },
}));

const mockMembershipFindOne = jest.fn();
const mockMembershipCreate = jest.fn();
jest.mock("../../../../../lib/models/membership", () => ({
  __esModule: true,
  default: {
    findOne: (...args: unknown[]) => mockMembershipFindOne(...args),
    create: (...args: unknown[]) => mockMembershipCreate(...args),
  },
}));

import { DELETE, POST } from "./route";

const VALID_CLUB_ID = "507f1f77bcf86cd799439011";
const EMPTY_REQUEST = {} as unknown as Request;
const jsonRequest = (value: unknown) =>
  ({ body: {}, json: async () => value }) as unknown as Request;

describe("POST /api/clubs/[id]/membership", () => {
  beforeEach(() => {
    mockRequireRole.mockReset();
    mockConnectToDatabase.mockReset();
    mockClubLean.mockReset();
    mockMembershipFindOne.mockReset();
    mockMembershipCreate.mockReset();
  });

  it("returns 401 for unauthenticated visitors", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: false,
      status: 401,
      user: null,
    });

    const response = await POST(EMPTY_REQUEST, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });

    expect(response.status).toBe(401);
  });

  it("returns 403 for club officers", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: false,
      status: 403,
      user: null,
    });

    const response = await POST(EMPTY_REQUEST, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });

    expect(response.status).toBe(403);
  });

  it("returns 404 when club id is invalid or published club is not found", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });

    const invalidIdResponse = await POST(EMPTY_REQUEST, {
      params: Promise.resolve({ id: "not-an-object-id" }),
    });
    expect(invalidIdResponse.status).toBe(404);
    expect(mockConnectToDatabase).not.toHaveBeenCalled();

    mockClubLean.mockResolvedValue(null);
    const missingClubResponse = await POST(EMPTY_REQUEST, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });
    expect(missingClubResponse.status).toBe(404);
  });

  it("returns 409 when membership is already pending or approved", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });
    mockClubLean.mockResolvedValue({
      _id: VALID_CLUB_ID,
      name: "Robotics Club",
    });

    mockMembershipFindOne.mockResolvedValueOnce({ status: "pending" });
    const pendingResponse = await POST(EMPTY_REQUEST, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });
    expect(pendingResponse.status).toBe(409);

    mockMembershipFindOne.mockResolvedValueOnce({ status: "approved" });
    const approvedResponse = await POST(EMPTY_REQUEST, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });
    expect(approvedResponse.status).toBe(409);
  });

  it("reuses rejected, withdrawn, or left records, refreshes requestedAt, and returns 201", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });
    mockClubLean.mockResolvedValue({
      _id: VALID_CLUB_ID,
      name: "Robotics Club",
    });

    const save = jest.fn().mockResolvedValue(undefined);
    const initialRequestedAt = new Date("2026-01-01T00:00:00.000Z");
    const existing = {
      _id: "m-1",
      clubId: VALID_CLUB_ID,
      status: "withdrawn",
      reason: "Original reason",
      requestedAt: initialRequestedAt,
      respondedAt: new Date("2026-01-02T00:00:00.000Z"),
      save,
    };
    mockMembershipFindOne.mockResolvedValue(existing);

    const response = await POST(jsonRequest({ reason: "Updated reason" }), {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });
    const data = await response.json();

    expect(save).toHaveBeenCalled();
    expect(existing.status).toBe("pending");
    expect(existing.reason).toBe("Updated reason");
    expect(existing.respondedAt).toBeNull();
    expect(existing.requestedAt.getTime()).toBeGreaterThan(
      initialRequestedAt.getTime(),
    );
    expect(response.status).toBe(201);
    expect(data.membership.status).toBe("pending");
    expect(data.membership.clubName).toBe("Robotics Club");
    expect(mockMembershipCreate).not.toHaveBeenCalled();
  });

  it("creates a new membership request and returns 201", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });
    mockClubLean.mockResolvedValue({
      _id: VALID_CLUB_ID,
      name: "Robotics Club",
    });
    mockMembershipFindOne.mockResolvedValue(null);
    mockMembershipCreate.mockResolvedValue({
      _id: "m-2",
      clubId: VALID_CLUB_ID,
      status: "pending",
      reason: "I like robotics.",
      requestedAt: new Date("2026-01-01T10:00:00.000Z"),
      respondedAt: null,
    });

    const response = await POST(jsonRequest({ reason: "I like robotics." }), {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(mockMembershipCreate).toHaveBeenCalledWith(
      expect.objectContaining({ reason: "I like robotics." }),
    );
    expect(data.membership).toEqual({
      id: "m-2",
      clubId: VALID_CLUB_ID,
      clubName: "Robotics Club",
      status: "pending",
      reason: "I like robotics.",
      requestedAt: "2026-01-01T10:00:00.000Z",
      respondedAt: null,
    });
  });

  it("returns 409 on MongoDB duplicate-key race condition", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });
    mockClubLean.mockResolvedValue({
      _id: VALID_CLUB_ID,
      name: "Robotics Club",
    });
    mockMembershipFindOne.mockResolvedValue(null);
    mockMembershipCreate.mockRejectedValue({ code: 11000 });

    const response = await POST(EMPTY_REQUEST, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });

    expect(response.status).toBe(409);
  });
});

describe("DELETE /api/clubs/[id]/membership", () => {
  beforeEach(() => {
    mockRequireRole.mockReset();
    mockConnectToDatabase.mockReset();
    mockClubLean.mockReset();
    mockMembershipFindOne.mockReset();
  });

  it("returns 401 when unauthenticated and 403 for club officers", async () => {
    mockRequireRole.mockResolvedValueOnce({
      authorized: false,
      status: 401,
      user: null,
    });
    expect(
      (
        await DELETE(EMPTY_REQUEST, {
          params: Promise.resolve({ id: VALID_CLUB_ID }),
        })
      ).status,
    ).toBe(401);

    mockRequireRole.mockResolvedValueOnce({
      authorized: false,
      status: 403,
      user: null,
    });
    expect(
      (
        await DELETE(EMPTY_REQUEST, {
          params: Promise.resolve({ id: VALID_CLUB_ID }),
        })
      ).status,
    ).toBe(403);
  });

  it("returns 404 when membership does not exist", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });
    mockMembershipFindOne.mockResolvedValue(null);

    const response = await DELETE(EMPTY_REQUEST, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });

    expect(response.status).toBe(404);
  });

  it("withdraws a pending request and returns 200", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });
    const save = jest.fn().mockResolvedValue(undefined);
    const existing = {
      _id: "m-1",
      clubId: VALID_CLUB_ID,
      status: "pending",
      requestedAt: new Date("2026-01-01T10:00:00.000Z"),
      respondedAt: null,
      save,
    };
    mockMembershipFindOne.mockResolvedValue(existing);
    mockClubLean.mockResolvedValue({ name: "Robotics Club" });

    const response = await DELETE(EMPTY_REQUEST, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });
    const data = await response.json();

    expect(save).toHaveBeenCalled();
    expect(response.status).toBe(200);
    expect(data.membership.status).toBe("withdrawn");
    expect(data.membership.respondedAt).not.toBeNull();
  });

  it("leaves an approved membership and returns 200", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });
    const save = jest.fn().mockResolvedValue(undefined);
    const existing = {
      _id: "m-1",
      clubId: VALID_CLUB_ID,
      status: "approved",
      requestedAt: new Date("2026-01-01T10:00:00.000Z"),
      respondedAt: new Date("2026-01-02T10:00:00.000Z"),
      save,
    };
    mockMembershipFindOne.mockResolvedValue(existing);
    mockClubLean.mockResolvedValue({ name: "Robotics Club" });

    const response = await DELETE(EMPTY_REQUEST, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });
    const data = await response.json();

    expect(save).toHaveBeenCalled();
    expect(response.status).toBe(200);
    expect(data.membership.status).toBe("left");
  });

  it("returns 409 when membership is rejected, withdrawn, or left", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });

    for (const status of ["rejected", "withdrawn", "left"] as const) {
      mockMembershipFindOne.mockResolvedValueOnce({ status });
      const response = await DELETE(EMPTY_REQUEST, {
        params: Promise.resolve({ id: VALID_CLUB_ID }),
      });
      expect(response.status).toBe(409);
    }
  });
});
