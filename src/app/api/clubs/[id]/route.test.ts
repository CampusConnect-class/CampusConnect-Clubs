jest.mock("mongoose", () => ({
  __esModule: true,
  default: {
    Types: {
      ObjectId: {
        isValid: (value: string) => /^[0-9a-fA-F]{24}$/.test(value),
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

const mockConnectToDatabase = jest.fn();
jest.mock("../../../../lib/database", () => ({
  connectToDatabase: () => mockConnectToDatabase(),
}));

const mockLean = jest.fn();
const mockFindOne = jest.fn<{ lean: typeof mockLean }, unknown[]>(() => ({
  lean: mockLean,
}));
jest.mock("../../../../lib/models/club", () => ({
  __esModule: true,
  default: {
    findOne: (...args: unknown[]) => mockFindOne(...args),
  },
}));

import { GET } from "./route";

const VALID_ID = "507f1f77bcf86cd799439011";

describe("GET /api/clubs/[id]", () => {
  beforeEach(() => {
    mockConnectToDatabase.mockReset().mockResolvedValue({});
    mockFindOne.mockClear();
    mockLean.mockReset();
  });

  it("returns 404 for an invalid ObjectId without querying the database", async () => {
    const response = await GET({} as Request, {
      params: Promise.resolve({ id: "not-a-valid-id" }),
    });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(data).toEqual({
      error: { code: "NOT_FOUND", message: "Club not found." },
    });
    expect(mockConnectToDatabase).not.toHaveBeenCalled();
  });

  it("returns 404 when club is missing, draft, or archived", async () => {
    mockLean.mockResolvedValue(null);

    const response = await GET({} as Request, {
      params: Promise.resolve({ id: VALID_ID }),
    });
    const data = await response.json();

    expect(response.status).toBe(404);
    expect(mockFindOne).toHaveBeenCalledWith({
      _id: VALID_ID,
      status: "published",
    });
    expect(data.error.code).toBe("NOT_FOUND");
  });

  it("returns 200 with public club shape for a published club", async () => {
    mockLean.mockResolvedValue({
      _id: { toString: () => VALID_ID },
      name: "Robotics Club",
      description: "Build robots together.",
      category: "Technology",
      campus: "Main",
      status: "published",
      ownerId: "officer-1",
      createdAt: new Date("2026-01-01T10:00:00.000Z"),
      updatedAt: new Date("2026-01-02T10:00:00.000Z"),
    });

    const response = await GET({} as Request, {
      params: Promise.resolve({ id: VALID_ID }),
    });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toEqual({
      club: {
        id: VALID_ID,
        name: "Robotics Club",
        description: "Build robots together.",
        category: "Technology",
        campus: "Main",
        status: "published",
        createdAt: "2026-01-01T10:00:00.000Z",
        updatedAt: "2026-01-02T10:00:00.000Z",
      },
    });
    expect("ownerId" in data.club).toBe(false);
  });
});
