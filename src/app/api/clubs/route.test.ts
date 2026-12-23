jest.mock("mongoose", () => {
  class ValidationError extends Error {}
  return {
    __esModule: true,
    default: {
      Error: { ValidationError },
    },
  };
});

jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn((body: unknown, init?: { status?: number }) => ({
      status: init?.status ?? 200,
      json: async () => body,
    })),
  },
}));

const mockAuth = jest.fn();
jest.mock("../../../auth", () => ({
  auth: () => mockAuth(),
}));

const mockConnectToDatabase = jest.fn();
jest.mock("../../../lib/database", () => ({
  connectToDatabase: () => mockConnectToDatabase(),
}));

const mockLean = jest.fn();
const mockLimit = jest.fn(() => ({ lean: mockLean }));
const mockSkip = jest.fn(() => ({ limit: mockLimit }));
const mockSort = jest.fn(() => ({ skip: mockSkip }));
const mockFind = jest.fn<{ sort: typeof mockSort }, unknown[]>(() => ({
  sort: mockSort,
}));
const mockCountDocuments = jest.fn();
const mockCreate = jest.fn<Promise<unknown>, unknown[]>();

jest.mock("../../../lib/models/club", () => ({
  __esModule: true,
  default: {
    find: (...args: unknown[]) => mockFind(...args),
    countDocuments: (...args: unknown[]) => mockCountDocuments(...args),
    create: (...args: unknown[]) => mockCreate(...args),
  },
}));

import { GET, POST } from "./route";
import type { NextRequest } from "next/server";

function createGetRequest(query = ""): NextRequest {
  const url = `http://localhost:3100/api/clubs${query}`;
  return {
    nextUrl: new URL(url),
  } as unknown as NextRequest;
}

function createPostRequest(body: unknown, invalidJson = false): NextRequest {
  return {
    json: invalidJson
      ? jest.fn().mockRejectedValue(new SyntaxError("Unexpected token"))
      : jest.fn().mockResolvedValue(body),
  } as unknown as NextRequest;
}

describe("/api/clubs route", () => {
  beforeEach(() => {
    mockAuth.mockReset();
    mockConnectToDatabase.mockReset().mockResolvedValue({});
    mockFind.mockClear();
    mockSort.mockClear();
    mockSkip.mockClear();
    mockLimit.mockClear();
    mockLean.mockReset();
    mockCountDocuments.mockReset().mockResolvedValue(11);
    mockCreate.mockReset();
  });

  describe("GET /api/clubs", () => {
    it("returns published clubs matching query filters and omits ownerId", async () => {
      mockLean.mockResolvedValue([
        {
          _id: { toString: () => "507f1f77bcf86cd799439011" },
          name: "Robotics Club",
          description: "Build robots together.",
          category: "Technology",
          department: "Engineering",
          campus: "Main",
          status: "published",
          ownerId: "officer-1",
          createdAt: new Date("2026-01-01T10:00:00.000Z"),
          updatedAt: new Date("2026-01-02T10:00:00.000Z"),
        },
      ]);

      const response = await GET(
        createGetRequest(
          "?q=robot&category=Technology&department=Engineering&campus=Main&page=2&pageSize=5",
        ),
      );
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(mockConnectToDatabase).toHaveBeenCalledTimes(1);
      expect(mockFind).toHaveBeenCalledWith({
        status: "published",
        category: "Technology",
        department: "Engineering",
        $and: [
          { $or: [{ name: /robot/i }, { description: /robot/i }] },
          { $or: [{ campus: "Main" }, { campus: "North" }] },
        ],
      });
      expect(mockSort).toHaveBeenCalledWith({ createdAt: -1, _id: -1 });
      expect(mockSkip).toHaveBeenCalledWith(5);
      expect(mockLimit).toHaveBeenCalledWith(5);
      expect(mockCountDocuments).toHaveBeenCalledWith({
        status: "published",
        category: "Technology",
        department: "Engineering",
        $and: [
          { $or: [{ name: /robot/i }, { description: /robot/i }] },
          { $or: [{ campus: "Main" }, { campus: "North" }] },
        ],
      });
      expect(data).toEqual({
        clubs: [
          {
            id: "507f1f77bcf86cd799439011",
            name: "Robotics Club",
            description: "Build robots together.",
            category: "Technology",
            department: "Engineering",
            campus: "Main",
            status: "published",
            createdAt: "2026-01-01T10:00:00.000Z",
            updatedAt: "2026-01-02T10:00:00.000Z",
          },
        ],
        pagination: { page: 2, pageSize: 5, total: 11, totalPages: 3 },
      });
      expect("ownerId" in data.clubs[0]).toBe(false);
    });

    it("rejects invalid pagination parameters", async () => {
      for (const query of [
        "?pageSize=101",
        "?page=9007199254740991&pageSize=100",
      ]) {
        const response = await GET(createGetRequest(query));
        const data = await response.json();

        expect(response.status).toBe(400);
        expect(data.error.code).toBe("INVALID_PAGINATION");
      }
      expect(mockConnectToDatabase).not.toHaveBeenCalled();
    });

    it("returns 500 with ApiError envelope when database fails", async () => {
      mockConnectToDatabase.mockRejectedValue(new Error("DB down"));

      const response = await GET(createGetRequest());
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data).toEqual({
        error: {
          code: "INTERNAL_ERROR",
          message: "Unable to load clubs.",
        },
      });
    });
  });

  describe("POST /api/clubs", () => {
    it("rejects anonymous requests with 401", async () => {
      mockAuth.mockResolvedValue(null);

      const response = await POST(
        createPostRequest({
          name: "Robotics Club",
          description: "Build robots.",
          category: "Technology",
        }),
      );
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.error.code).toBe("UNAUTHORIZED");
      expect(mockCreate).not.toHaveBeenCalled();
    });

    it("rejects student requests with 403", async () => {
      mockAuth.mockResolvedValue({
        user: { id: "student-1", role: "student" },
      });

      const response = await POST(
        createPostRequest({
          name: "Robotics Club",
          description: "Build robots.",
          category: "Technology",
        }),
      );
      const data = await response.json();

      expect(response.status).toBe(403);
      expect(data.error.code).toBe("FORBIDDEN");
      expect(mockCreate).not.toHaveBeenCalled();
    });

    it("returns 400 on malformed JSON", async () => {
      mockAuth.mockResolvedValue({
        user: { id: "officer-1", role: "club_officer" },
      });

      const response = await POST(createPostRequest(null, true));
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error.code).toBe("INVALID_JSON");
      expect(mockCreate).not.toHaveBeenCalled();
    });

    it("returns 400 with useful validation errors for invalid input", async () => {
      mockAuth.mockResolvedValue({
        user: { id: "officer-1", role: "club_officer" },
      });

      const response = await POST(
        createPostRequest({ name: "", description: "   ", category: "" }),
      );
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error.code).toBe("VALIDATION_ERROR");
      expect(data.error.message).toContain("Club name is required.");
      expect(mockCreate).not.toHaveBeenCalled();
    });

    it("allows a club officer to create a draft club owned by them", async () => {
      mockAuth.mockResolvedValue({
        user: { id: "officer-1", role: "club_officer" },
      });
      mockCreate.mockResolvedValue({
        _id: { toString: () => "507f1f77bcf86cd799439022" },
        name: "Robotics Club",
        description: "Build robots together.",
        category: "Technology",
        department: "Engineering",
        campus: "Main",
        contactDetails: "robotics@example.edu",
        membershipInfo: "Open to all students.",
        status: "draft",
        ownerId: "officer-1",
        createdAt: new Date("2026-01-01T10:00:00.000Z"),
        updatedAt: new Date("2026-01-01T10:00:00.000Z"),
      });

      const response = await POST(
        createPostRequest({
          name: " Robotics Club ",
          description: " Build robots together. ",
          category: "Technology",
          department: "Engineering",
          campus: "Main",
          contactDetails: "robotics@example.edu",
          membershipInfo: "Open to all students.",
          status: "published",
          ownerId: "spoofed-owner",
        }),
      );
      const data = await response.json();

      expect(response.status).toBe(201);
      expect(mockCreate).toHaveBeenCalledWith({
        name: "Robotics Club",
        description: "Build robots together.",
        category: "Technology",
        department: "Engineering",
        campus: "Main",
        contactDetails: "robotics@example.edu",
        membershipInfo: "Open to all students.",
        status: "draft",
        ownerId: "officer-1",
      });
      expect(data.club.status).toBe("draft");
      expect("ownerId" in data.club).toBe(false);
    });
  });
});
