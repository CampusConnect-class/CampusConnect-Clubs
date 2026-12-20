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

describe("/api/clubs/[id]/membership", () => {
  beforeEach(() => {
    mockRequireRole.mockReset();
    mockConnectToDatabase.mockReset();
    mockClubLean.mockReset();
    mockMembershipFindOne.mockReset();
    mockMembershipCreate.mockReset();
  });

  it("POST returns 401 for unauthenticated visitors", async () => {
    mockRequireRole.mockResolvedValue({ authorized: false, status: 401, user: null });

    const response = await POST({} as unknown as Request, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });

    expect(response.status).toBe(401);
  });

  it("POST returns 403 for club officers", async () => {
    mockRequireRole.mockResolvedValue({ authorized: false, status: 403, user: null });

    const response = await POST({} as unknown as Request, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });

    expect(response.status).toBe(403);
  });

  it("POST returns 404 when published club is not found", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });
    mockClubLean.mockResolvedValue(null);

    const response = await POST({} as unknown as Request, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });

    expect(response.status).toBe(404);
  });

  it("POST returns 409 when membership is already pending or approved", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });
    mockClubLean.mockResolvedValue({ _id: VALID_CLUB_ID, name: "Robotics Club" });
    mockMembershipFindOne.mockResolvedValue({ status: "pending" });

    const response = await POST({} as unknown as Request, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });

    expect(response.status).toBe(409);
  });

  it("POST reuses rejected/withdrawn/left record and returns 201", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });
    mockClubLean.mockResolvedValue({ _id: VALID_CLUB_ID, name: "Robotics Club" });
    const save = jest.fn().mockResolvedValue(undefined);
    const existing = {
      _id: "m-1",
      clubId: VALID_CLUB_ID,
      status: "withdrawn",
      requestedAt: new Date("2026-01-01T00:00:00.000Z"),
      respondedAt: new Date("2026-01-02T00:00:00.000Z"),
      save,
    };
    mockMembershipFindOne.mockResolvedValue(existing);

    const response = await POST({} as unknown as Request, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });
    const data = await response.json();

    expect(save).toHaveBeenCalled();
    expect(existing.status).toBe("pending");
    expect(existing.respondedAt).toBeNull();
    expect(response.status).toBe(201);
    expect(data.membership.status).toBe("pending");
    expect(data.membership.clubName).toBe("Robotics Club");
  });

  it("POST creates a new membership request and returns 201", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });
    mockClubLean.mockResolvedValue({ _id: VALID_CLUB_ID, name: "Robotics Club" });
    mockMembershipFindOne.mockResolvedValue(null);
    mockMembershipCreate.mockResolvedValue({
      _id: "m-2",
      clubId: VALID_CLUB_ID,
      status: "pending",
      requestedAt: new Date("2026-01-01T10:00:00.000Z"),
      respondedAt: null,
    });

    const response = await POST({} as unknown as Request, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });
    const data = await response.json();

    expect(response.status).toBe(201);
    expect(data.membership).toEqual({
      id: "m-2",
      clubId: VALID_CLUB_ID,
      clubName: "Robotics Club",
      status: "pending",
      requestedAt: "2026-01-01T10:00:00.000Z",
      respondedAt: null,
    });
  });

  it("DELETE withdraws a pending request and returns 200", async () => {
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

    const response = await DELETE({} as unknown as Request, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });
    const data = await response.json();

    expect(save).toHaveBeenCalled();
    expect(response.status).toBe(200);
    expect(data.membership.status).toBe("withdrawn");
  });

  it("DELETE returns 409 when membership is already rejected, withdrawn, or left", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });
    mockMembershipFindOne.mockResolvedValue({ status: "rejected" });

    const response = await DELETE({} as unknown as Request, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });

    expect(response.status).toBe(409);
  });
});
