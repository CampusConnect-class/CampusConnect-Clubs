import { vi } from "vitest";
import {
  createApiClubsAdapter,
  createMockClubsAdapter,
  extractClubFilterOptions,
  filterPublishedClubs,
} from "./clubs-adapter";
import type { Club } from "@/types/club";

const SAMPLE_CLUBS: Club[] = [
  {
    id: "1",
    name: "Robotics Club",
    description: "Build autonomous robots and hardware prototypes.",
    category: "Technology",
    department: "Engineering",
    campus: "Main",
    status: "published",
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "2",
    name: "Draft Secret Club",
    description: "Should never appear in public discovery.",
    category: "Technology",
    department: "Engineering",
    campus: "Main",
    status: "draft",
    createdAt: "2026-12-01T10:00:00.000Z",
    updatedAt: "2026-12-01T10:00:00.000Z",
  },
  {
    id: "3",
    name: "Campus Debate Society",
    description: "Weekly robotics ethics and policy debates.",
    category: "Academic",
    department: "Humanities",
    campus: "North",
    status: "published",
    createdAt: "2026-12-02T10:00:00.000Z",
    updatedAt: "2026-12-02T10:00:00.000Z",
  },
  {
    id: "4",
    name: "Archived Club",
    description: "No longer listed publicly.",
    category: "Academic",
    department: "Humanities",
    campus: "North",
    status: "archived",
    createdAt: "2026-12-02T10:00:00.000Z",
    updatedAt: "2026-12-02T10:00:00.000Z",
  },
];

describe("clubs discovery adapter", () => {
  it("excludes draft and archived clubs from public discovery", () => {
    const published = filterPublishedClubs(SAMPLE_CLUBS);
    expect(published.map((club) => club.id)).toEqual(["1", "3"]);
  });

  it("matches search query case-insensitively across name and description", () => {
    const results = filterPublishedClubs(SAMPLE_CLUBS, { q: "ROBOTICS" });
    expect(results.map((club) => club.id)).toEqual(["1", "3"]);
  });
  it("matches partial search queries", () => {
  const results = filterPublishedClubs(SAMPLE_CLUBS, { q: "robot" });

  expect(results.map((club) => club.id)).toEqual(["1", "3"]);
});

  it("applies exact category, department, and campus filters together", () => {
    const results = filterPublishedClubs(SAMPLE_CLUBS, {
      q: "robotics",
      category: "Academic",
      department: "Humanities",
      campus: "North",
    });

    expect(results.map((club) => club.id)).toEqual(["3"]);
  });

  it("includes legacy North clubs when filtering for Main campus", () => {
    const results = filterPublishedClubs(SAMPLE_CLUBS, { campus: "Main" });

    expect(results.map((club) => club.id)).toEqual(["1", "3"]);
  });

  it("extracts sorted filter options from published clubs only", () => {
    expect(extractClubFilterOptions(SAMPLE_CLUBS)).toEqual({
      categories: ["Academic", "Technology"],
      departments: ["Engineering", "Humanities"],
      campuses: ["Main"],
    });
  });

  it("provides an async mock adapter matching the discovery contract", async () => {
    const adapter = createMockClubsAdapter(SAMPLE_CLUBS);

    const listing = await adapter.listPublishedClubs(
      { category: "Technology" },
      1,
      1,
    );
    const options = await adapter.getFilterOptions();

    expect(listing.clubs).toHaveLength(1);
    expect(listing.clubs[0].name).toBe("Robotics Club");
    expect(listing.pagination).toEqual({
      page: 1,
      pageSize: 1,
      total: 1,
      totalPages: 1,
    });
    expect(options.categories).toEqual(["Academic", "Technology"]);
  });
});
  describe("API adapter", () => {
    it("loads published clubs from the API", async () => {
      const fetcher = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          clubs: SAMPLE_CLUBS,
          pagination: { page: 1, pageSize: 12, total: 2, totalPages: 1 },
        }),
      });

      const adapter = createApiClubsAdapter(fetcher as unknown as typeof fetch);

      const listing = await adapter.listPublishedClubs();

      expect(fetcher).toHaveBeenCalledWith("/api/clubs?page=1&pageSize=12");
      expect(listing.clubs.map((club) => club.id)).toEqual(["1", "3"]);
      expect(listing.pagination.total).toBe(2);
    });

    it("sends search and filter parameters to the API", async () => {
      const fetcher = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          clubs: SAMPLE_CLUBS,
          pagination: { page: 2, pageSize: 5, total: 10, totalPages: 2 },
        }),
      });

      const adapter = createApiClubsAdapter(fetcher as unknown as typeof fetch);

      await adapter.listPublishedClubs(
        {
          q: "robot",
          category: "Technology",
          department: "Engineering",
          campus: "Main",
        },
        2,
        5,
      );

      expect(fetcher).toHaveBeenCalledWith(
        "/api/clubs?q=robot&category=Technology&department=Engineering&campus=Main&page=2&pageSize=5",
      );
    });

    it("throws an error when the API request fails", async () => {
      const fetcher = vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({}),
      });

      const adapter = createApiClubsAdapter(fetcher as unknown as typeof fetch);

      await expect(adapter.listPublishedClubs()).rejects.toThrow(
        "Unable to load clubs.",
      );
    });

    it("throws an error when the API response is invalid", async () => {
      const fetcher = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ invalid: [] }),
      });

      const adapter = createApiClubsAdapter(fetcher as unknown as typeof fetch);

      await expect(adapter.listPublishedClubs()).rejects.toThrow(
        "Invalid clubs API response.",
      );
    });

    it("extracts filter options using the API", async () => {
      const fetcher = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          options: {
            categories: ["Academic", "Technology"],
            departments: ["Engineering", "Humanities"],
            campuses: ["Main"],
          },
        }),
      });

      const adapter = createApiClubsAdapter(fetcher as unknown as typeof fetch);

      const options = await adapter.getFilterOptions();

      expect(fetcher).toHaveBeenCalledWith("/api/clubs/options");
      expect(options.categories).toEqual(["Academic", "Technology"]);
      expect(options.departments).toEqual(["Engineering", "Humanities"]);
      expect(options.campuses).toEqual(["Main"]);
    });
  });

