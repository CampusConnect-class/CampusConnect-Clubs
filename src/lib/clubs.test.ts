jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn((body: unknown, init?: { status?: number }) => ({
      body,
      status: init?.status ?? 200,
    })),
  },
}));

import {
  buildPublicClubsFilter,
  escapeRegex,
  serializePublicClub,
  validateCreateClubInput,
  validateUpdateClubInput,
} from "./clubs";

describe("clubs helpers", () => {
  describe("escapeRegex", () => {
    it("escapes regex metacharacters", () => {
      expect(escapeRegex("C++ (Lab) [v1.0]?")).toBe("C\\+\\+ \\(Lab\\) \\[v1\\.0\\]\\?");
    });
  });

  describe("serializePublicClub", () => {
    it("maps a club document to the public API shape and omits ownerId", () => {
      const createdAt = new Date("2026-01-01T10:00:00.000Z");
      const updatedAt = new Date("2026-01-02T12:00:00.000Z");

      const serialized = serializePublicClub({
        _id: { toString: () => "club-123" },
        name: "Robotics Club",
        description: "Build and learn together.",
        category: "Technology",
        department: "Engineering",
        campus: "Main",
        contactDetails: "robotics@example.edu",
        membershipInfo: "Open to all students.",
        status: "published",
        ownerId: "officer-secret-id",
        createdAt,
        updatedAt,
      });

      expect(serialized).toEqual({
        id: "club-123",
        name: "Robotics Club",
        description: "Build and learn together.",
        category: "Technology",
        department: "Engineering",
        campus: "Main",
        contactDetails: "robotics@example.edu",
        membershipInfo: "Open to all students.",
        status: "published",
        createdAt: "2026-01-01T10:00:00.000Z",
        updatedAt: "2026-01-02T12:00:00.000Z",
      });
      expect("ownerId" in serialized).toBe(false);
    });

    it("omits empty optional fields", () => {
      const serialized = serializePublicClub({
        _id: "club-456",
        name: "Chess Club",
        description: "Weekly games.",
        category: "Recreation",
        department: "",
        campus: null,
        status: "draft",
        createdAt: "2026-01-01T10:00:00.000Z",
        updatedAt: "2026-01-01T10:00:00.000Z",
      });

      expect(serialized.department).toBeUndefined();
      expect(serialized.campus).toBeUndefined();
      expect(serialized.contactDetails).toBeUndefined();
      expect(serialized.membershipInfo).toBeUndefined();
    });
  });

  describe("buildPublicClubsFilter", () => {
    it("always restricts to published clubs", () => {
      expect(buildPublicClubsFilter(new URLSearchParams())).toEqual({
        status: "published",
      });
    });

    it("combines case-insensitive search with exact filters and the legacy Main alias", () => {
      const params = new URLSearchParams({
        q: "  robot+ ",
        category: "Technology",
        department: "Engineering",
        campus: "Main",
      });

      const filter = buildPublicClubsFilter(params);
      expect(filter.status).toBe("published");
      expect(filter.category).toBe("Technology");
      expect(filter.department).toBe("Engineering");
      expect(filter.$and).toEqual([
        {
          $or: [{ name: /robot\+/i }, { description: /robot\+/i }],
        },
        {
          $or: [{ campus: "Main" }, { campus: "North" }],
        },
      ]);
    });
  });

  describe("validateCreateClubInput", () => {
    it("accepts valid input, trims fields, and ignores protected fields", () => {
      const result = validateCreateClubInput({
        name: "  Robotics Club  ",
        description: "  Build and learn together. ",
        category: " Technology ",
        department: " Engineering ",
        campus: "   ",
        contactDetails: "robotics@example.edu",
        membershipInfo: "Open to all students.",
        status: "published",
        ownerId: "spoofed-id",
      });

      expect(result).toEqual({
        ok: true,
        data: {
          name: "Robotics Club",
          description: "Build and learn together.",
          category: "Technology",
          department: "Engineering",
          contactDetails: "robotics@example.edu",
          membershipInfo: "Open to all students.",
        },
      });
    });

    it("rejects non-object bodies", () => {
      expect(validateCreateClubInput(null)).toEqual({
        ok: false,
        message: "Request body must be a JSON object.",
      });
      expect(validateCreateClubInput([])).toEqual({
        ok: false,
        message: "Request body must be a JSON object.",
      });
    });

    it("returns useful errors for missing required fields and wrong optional types", () => {
      const result = validateCreateClubInput({
        name: "   ",
        description: "",
        category: 123,
        campus: 456,
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.message).toContain("Club name is required.");
        expect(result.message).toContain("Description is required.");
        expect(result.message).toContain("Category is required.");
        expect(result.message).toContain("Campus must be a string.");
      }
    });
  });

  describe("validateUpdateClubInput", () => {
    it("accepts editable fields and ignores protected fields", () => {
      expect(validateUpdateClubInput({
        name: "  Updated Club  ",
        department: "  Engineering ",
        status: "published",
        ownerId: "spoofed-owner",
      })).toEqual({
        ok: true,
        data: {
          name: "Updated Club",
          department: "Engineering",
        },
      });
    });

    it("allows clearing optional fields", () => {
      expect(validateUpdateClubInput({
        membershipInfo: "",
        campus: "",
      })).toEqual({
        ok: true,
        data: {
          membershipInfo: "",
          campus: "",
        },
      });
    });

    it("rejects no editable fields", () => {
      expect(validateUpdateClubInput({
        status: "published",
        ownerId: "spoofed-owner",
      })).toEqual({
        ok: false,
        message: "Provide at least one editable club profile field.",
      });
    });

    it("rejects empty required fields, wrong optional types, and invalid campuses", () => {
      expect(validateUpdateClubInput({ name: "  " })).toEqual({
        ok: false,
        message: "Club name must be a non-empty string.",
      });
      expect(validateUpdateClubInput({ campus: 123 })).toEqual({
        ok: false,
        message: "Campus must be a string.",
      });
      expect(validateUpdateClubInput({ campus: "North" })).toEqual({
        ok: false,
        message: "Campus must be Main or Health Sciences.",
      });
      expect(validateUpdateClubInput({ campus: "Health Sciences" })).toEqual({
        ok: true,
        data: { campus: "Health Sciences" },
      });
    });
  });
});
