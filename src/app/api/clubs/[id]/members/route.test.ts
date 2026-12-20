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
const mockClubFindById = jest.fn<{ lean: typeof mockClubLean }, unknown[]>(
  () => ({ lean: mockClubLean }),
);
jest.mock("../../../../../lib/models/club", () => ({
  __esModule: true,
  default: {
    findById: (...args: unknown[]) => mockClubFindById(...args),
  },
}));

const mockLean = jest.fn();
const mockSort = jest.fn(() => ({ lean: mockLean }));
const mockPopulate = jest.fn(() => ({ sort: mockSort }));
const mockFind = jest.fn<{ populate: typeof mockPopulate }, unknown[]>(() => ({
  populate: mockPopulate,
}));
jest.mock("../../../../../lib/models/membership", () => ({
  __esModule: true,
  default: {
    find: (...args: unknown[]) => mockFind(...args),
  },
}));

import { GET } from "./route";

const VALID_CLUB_ID = "507f1f77bcf86cd799439011";

describe("GET /api/clubs/[id]/members", () => {
  beforeEach(() => {
    mockRequireRole.mockReset();
    mockConnectToDatabase.mockReset();
    mockClubLean.mockReset();
    mockLean.mockReset();
    mockFind.mockClear();
  });

  it("returns 403 for non-owning club officer", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "officer-1", role: "club_officer" },
    });
    mockClubLean.mockResolvedValue({
      ownerId: { toString: () => "other-officer" },
    });

    const response = await GET({} as unknown as Request, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });

    expect(response.status).toBe(403);
  });

  it("returns approved members with minimal profile fields for owning officer", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "officer-1", role: "club_officer" },
    });
    mockClubLean.mockResolvedValue({
      ownerId: { toString: () => "officer-1" },
    });
    mockLean.mockResolvedValue([
      {
        userId: { _id: "student-1", name: "Ada Student" },
        requestedAt: new Date("2026-01-01T10:00:00.000Z"),
        respondedAt: new Date("2026-01-02T12:00:00.000Z"),
      },
    ]);

    const response = await GET({} as unknown as Request, {
      params: Promise.resolve({ id: VALID_CLUB_ID }),
    });
    const data = await response.json();

    expect(mockFind).toHaveBeenCalledWith({
      clubId: VALID_CLUB_ID,
      status: "approved",
    });
    expect(response.status).toBe(200);
    expect(data).toEqual({
      members: [
        {
          id: "student-1",
          name: "Ada Student",
          joinedAt: "2026-01-02T12:00:00.000Z",
        },
      ],
    });
  });
});
