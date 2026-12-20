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

const mockRequireRole = jest.fn();
jest.mock("../../../../../lib/auth/authorization", () => ({
  requireRole: (...args: unknown[]) => mockRequireRole(...args),
}));

const mockConnectToDatabase = jest.fn();
jest.mock("../../../../../lib/database", () => ({
  connectToDatabase: () => mockConnectToDatabase(),
}));

const mockClubLean = jest.fn();
const mockFindById = jest.fn<
  { lean: typeof mockClubLean },
  unknown[]
>(() => ({ lean: mockClubLean }));
const mockUpdatedLean = jest.fn();
const mockFindOneAndUpdate = jest.fn<
  { lean: typeof mockUpdatedLean },
  unknown[]
>(() => ({ lean: mockUpdatedLean }));
jest.mock("../../../../../lib/models/club", () => ({
  __esModule: true,
  default: {
    findById: (...args: unknown[]) => mockFindById(...args),
    findOneAndUpdate: (...args: unknown[]) => mockFindOneAndUpdate(...args),
  },
}));

import { PATCH } from "./route";

const VALID_ID = "507f1f77bcf86cd799439011";

function createRequest(body: unknown, invalidJson = false): Request {
  return {
    json: invalidJson
      ? jest.fn().mockRejectedValue(new SyntaxError("Unexpected token"))
      : jest.fn().mockResolvedValue(body),
  } as unknown as Request;
}

function createClub(status: "draft" | "published" | "archived") {
  return {
    _id: { toString: () => VALID_ID },
    name: "Robotics Club",
    description: "Build robots together.",
    category: "Technology",
    status,
    ownerId: "officer-1",
    createdAt: new Date("2026-01-01T10:00:00.000Z"),
    updatedAt: new Date("2026-01-02T10:00:00.000Z"),
  };
}

describe("PATCH /api/clubs/[id]/status", () => {
  beforeEach(() => {
    mockRequireRole.mockReset().mockResolvedValue({
      authorized: true,
      status: 200,
      user: { id: "officer-1", role: "club_officer" },
    });
    mockConnectToDatabase.mockReset().mockResolvedValue({});
    mockFindById.mockClear();
    mockClubLean.mockReset();
    mockFindOneAndUpdate.mockClear();
    mockUpdatedLean.mockReset();
  });

  it("requires an authenticated club officer", async () => {
    mockRequireRole.mockResolvedValue({
      authorized: false,
      status: 401,
      user: null,
    });

    const response = await PATCH(createRequest({ status: "published" }), {
      params: Promise.resolve({ id: VALID_ID }),
    });

    expect(response.status).toBe(401);
    expect(mockConnectToDatabase).not.toHaveBeenCalled();
  });

  it("returns 404 for invalid or missing clubs", async () => {
    const invalidIdResponse = await PATCH(
      createRequest({ status: "published" }),
      { params: Promise.resolve({ id: "invalid" }) },
    );
    expect(invalidIdResponse.status).toBe(404);
    expect(mockConnectToDatabase).not.toHaveBeenCalled();

    mockClubLean.mockResolvedValue(null);
    const missingResponse = await PATCH(
      createRequest({ status: "published" }),
      { params: Promise.resolve({ id: VALID_ID }) },
    );
    expect(missingResponse.status).toBe(404);
    expect(mockFindOneAndUpdate).not.toHaveBeenCalled();
  });

  it("rejects malformed JSON and unsupported statuses", async () => {
    const malformed = await PATCH(createRequest(null, true), {
      params: Promise.resolve({ id: VALID_ID }),
    });
    const unsupported = await PATCH(createRequest({ status: "draft" }), {
      params: Promise.resolve({ id: VALID_ID }),
    });

    expect(malformed.status).toBe(400);
    expect(unsupported.status).toBe(400);
    expect(mockConnectToDatabase).not.toHaveBeenCalled();
  });

  it("rejects officers who do not own the club", async () => {
    mockClubLean.mockResolvedValue({ ...createClub("draft"), ownerId: "officer-2" });

    const response = await PATCH(createRequest({ status: "published" }), {
      params: Promise.resolve({ id: VALID_ID }),
    });

    expect(response.status).toBe(403);
    expect(mockFindOneAndUpdate).not.toHaveBeenCalled();
  });

  it.each([
    ["draft", "archived"],
    ["published", "published"],
    ["archived", "published"],
  ] as const)("rejects the invalid transition %s -> %s", async (current, target) => {
    mockClubLean.mockResolvedValue(createClub(current));

    const response = await PATCH(createRequest({ status: target }), {
      params: Promise.resolve({ id: VALID_ID }),
    });

    expect(response.status).toBe(409);
    expect(mockFindOneAndUpdate).not.toHaveBeenCalled();
  });

  it.each([
    ["draft", "published"],
    ["published", "archived"],
  ] as const)("allows the owner to transition %s -> %s", async (current, target) => {
    mockClubLean.mockResolvedValue(createClub(current));
    mockUpdatedLean.mockResolvedValue(createClub(target));

    const response = await PATCH(createRequest({ status: target }), {
      params: Promise.resolve({ id: VALID_ID }),
    });
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(mockFindOneAndUpdate).toHaveBeenCalledWith(
      { _id: VALID_ID, ownerId: "officer-1", status: current },
      { $set: { status: target } },
      { new: true, runValidators: true },
    );
    expect(data.club.status).toBe(target);
    expect("ownerId" in data.club).toBe(false);
  });

  it("rejects a concurrent status change", async () => {
    mockClubLean.mockResolvedValue(createClub("draft"));
    mockUpdatedLean.mockResolvedValue(null);

    const response = await PATCH(createRequest({ status: "published" }), {
      params: Promise.resolve({ id: VALID_ID }),
    });

    expect(response.status).toBe(409);
  });
});
