import {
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

  it("extracts sorted filter options from published clubs only", () => {
    expect(extractClubFilterOptions(SAMPLE_CLUBS)).toEqual({
      categories: ["Academic", "Technology"],
      departments: ["Engineering", "Humanities"],
      campuses: ["Main", "North"],
    });
  });

  it("provides an async mock adapter matching the discovery contract", async () => {
    const adapter = createMockClubsAdapter(SAMPLE_CLUBS);

    const clubs = await adapter.listPublishedClubs({ category: "Technology" });
    const options = await adapter.getFilterOptions();

    expect(clubs).toHaveLength(1);
    expect(clubs[0].name).toBe("Robotics Club");
    expect(options.categories).toEqual(["Academic", "Technology"]);
  });
});
