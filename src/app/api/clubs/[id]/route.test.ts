jest.mock("mongoose", () => ({
  __esModule: true,
  default: {
    Error: { ValidationError: class ValidationError extends Error {} },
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
const mockUpdatedLean = jest.fn();
const mockFindOneAndUpdate = jest.fn<{ lean: typeof mockUpdatedLean }, unknown[]>(
  () => ({ lean: mockUpdatedLean }),
);
const mockAuth = jest.fn();
jest.mock("../../../../auth", () => ({
  auth: () => mockAuth(),
}));
jest.mock("../../../../lib/models/club", () => ({
  __esModule: true,
  default: {
    findOne: (...args: unknown[]) => mockFindOne(...args),
    findOneAndUpdate: (...args: unknown[]) => mockFindOneAndUpdate(...args),
  },
}));

import { GET, PATCH } from "./route";

const VALID_ID = "507f1f77bcf86cd799439011";

describe("GET /api/clubs/[id]", () => {
  beforeEach(() => {
    mockConnectToDatabase.mockReset().mockResolvedValue({});
    mockFindOne.mockClear();
    mockLean.mockReset();
    mockFindOneAndUpdate.mockClear();
    mockUpdatedLean.mockReset();
    mockAuth.mockReset();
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

describe("PATCH /api/clubs/[id]", () => {
  beforeEach(() => {
    mockAuth.mockReset();
    mockConnectToDatabase.mockReset().mockResolvedValue({});
    mockFindOne.mockClear();
    mockLean.mockReset();
    mockFindOneAndUpdate.mockClear();
    mockUpdatedLean.mockReset();
  });

  function createPatchRequest(body: unknown, invalidJson = false): Request {
    return {
      json: invalidJson
        ? jest.fn().mockRejectedValue(new SyntaxError("Unexpected token"))
        : jest.fn().mockResolvedValue(body),
    } as unknown as Request;
  }

  it("rejects anonymous requests with 401", async () => {
    mockAuth.mockResolvedValue(null);
    const response = await PATCH(createPatchRequest({ name: "Updated" }), {
      params: Promise.resolve({ id: VALID_ID }),
    });
    expect(response.status).toBe(401);
  });

  it("rejects students with 403", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "student-1", role: "student" },
    });
    const response = await PATCH(createPatchRequest({ name: "Updated" }), {
      params: Promise.resolve({ id: VALID_ID }),
    });
    expect(response.status).toBe(403);
  });

  it("rejects malformed JSON with 400", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "officer-1", role: "club_officer" },
    });
    const response = await PATCH(createPatchRequest(null, true), {
      params: Promise.resolve({ id: VALID_ID }),
    });
    expect(response.status).toBe(400);
  });

  it("returns 404 for invalid or missing clubs", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "officer-1", role: "club_officer" },
    });
    const invalidResponse = await PATCH(createPatchRequest({ name: "Updated" }), {
      params: Promise.resolve({ id: "invalid" }),
    });
    expect(invalidResponse.status).toBe(404);

    mockLean.mockResolvedValue(null);
    const missingResponse = await PATCH(createPatchRequest({ name: "Updated" }), {
      params: Promise.resolve({ id: VALID_ID }),
    });
    expect(missingResponse.status).toBe(404);
  });

  it("rejects a non-owner with 403", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "officer-2", role: "club_officer" },
    });
    mockLean.mockResolvedValue({
      _id: VALID_ID,
      name: "Robotics Club",
      description: "Build robots.",
      category: "Technology",
      status: "draft",
      ownerId: "officer-1",
      createdAt: new Date("2026-01-01T10:00:00.000Z"),
      updatedAt: new Date("2026-01-01T10:00:00.000Z"),
    });

    const response = await PATCH(createPatchRequest({ name: "Updated" }), {
      params: Promise.resolve({ id: VALID_ID }),
    });
    expect(response.status).toBe(403);
    expect(mockFindOneAndUpdate).not.toHaveBeenCalled();
  });

  it("allows the owner to update editable fields", async () => {
    mockAuth.mockResolvedValue({
      user: { id: "officer-1", role: "club_officer" },
    });
    mockLean.mockResolvedValue({
      _id: VALID_ID,
      name: "Robotics Club",
      description: "Build robots.",
      category: "Technology",
      status: "draft",
      ownerId: "officer-1",
      createdAt: new Date("2026-01-01T10:00:00.000Z"),
      updatedAt: new Date("2026-01-01T10:00:00.000Z"),
    });
    mockUpdatedLean.mockResolvedValue({
      _id: { toString: () => VALID_ID },
      name: "Updated Robotics",
      description: "Build robots.",
      category: "Technology",
      status: "draft",
      ownerId: "officer-1",
      createdAt: new Date("2026-01-01T10:00:00.000Z"),
      updatedAt: new Date("2026-01-02T10:00:00.000Z"),
    });

    const response = await PATCH(
      createPatchRequest({ name: "  Updated Robotics  ", status: "published" }),
      { params: Promise.resolve({ id: VALID_ID }) },
    );
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(mockFindOneAndUpdate).toHaveBeenCalledWith(
      { _id: VALID_ID, ownerId: "officer-1" },
      { $set: { name: "Updated Robotics" } },
      { new: true, runValidators: true },
    );
    expect(data.club.name).toBe("Updated Robotics");
  });
});
