jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn((body: unknown, init?: { status?: number }) => ({
      status: init?.status ?? 200,
      json: async () => body,
    })),
  },
}));

const mockRequireRole = jest.fn();
jest.mock("../../../lib/auth/authorization", () => ({
  requireRole: (...args: unknown[]) => mockRequireRole(...args),
}));

const mockConnectToDatabase = jest.fn();
jest.mock("../../../lib/database", () => ({
  connectToDatabase: () => mockConnectToDatabase(),
}));

const mockLean = jest.fn();
const mockSort = jest.fn(() => ({ lean: mockLean }));
const mockPopulate = jest.fn(() => ({ sort: mockSort }));
const mockFind = jest.fn<{ populate: typeof mockPopulate }, unknown[]>(() => ({
  populate: mockPopulate,
}));
jest.mock("../../../lib/models/membership", () => ({
  __esModule: true,
  default: {
    find: (...args: unknown[]) => mockFind(...args),
  },
}));

import { GET } from "./route";

describe("GET /api/my-clubs", () => {
  beforeEach(() => {
    mockRequireRole.mockReset();
    mockConnectToDatabase.mockReset();
    mockLean.mockReset();
    mockFind.mockClear();
  });

  it("returns 401 when unauthenticated", async () => {
    mockRequireRole.mockResolvedValue({ authorized: false, status: 401, user: null });

    const response = await GET();

    expect(response.status).toBe(401);
  });

  it("returns only the authenticated student's memberships", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "student-1", role: "student" },
    });
    mockLean.mockResolvedValue([
      {
        _id: "m-1",
        clubId: { _id: "club-1", name: "Robotics Club" },
        status: "pending",
        requestedAt: new Date("2026-01-01T10:00:00.000Z"),
        respondedAt: null,
      },
    ]);

    const response = await GET();
    const data = await response.json();

    expect(mockFind).toHaveBeenCalledWith({ userId: "student-1" });
    expect(response.status).toBe(200);
    expect(data).toEqual({
      memberships: [
        {
          id: "m-1",
          clubId: "club-1",
          clubName: "Robotics Club",
          status: "pending",
          requestedAt: "2026-01-01T10:00:00.000Z",
          respondedAt: null,
        },
      ],
    });
  });
});
