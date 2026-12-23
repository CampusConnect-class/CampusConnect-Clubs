import {
  CLUB_CAMPUSES,
  CLUB_CATEGORIES,
  CLUB_STATUSES,
  MEMBERSHIP_STATUSES,
  type ClubStatus,
  type MembershipStatus,
} from "./club-constants";

describe("shared club and membership constants", () => {
  it("defines the complete club status vocabulary", () => {
    expect(CLUB_STATUSES).toEqual(["draft", "published", "archived"]);

    const status: ClubStatus = "published";
    expect(CLUB_STATUSES).toContain(status);
  });

  it("defines the complete membership status vocabulary", () => {
    expect(MEMBERSHIP_STATUSES).toEqual([
      "pending",
      "approved",
      "rejected",
      "withdrawn",
      "left",
    ]);

    const status: MembershipStatus = "pending";
    expect(MEMBERSHIP_STATUSES).toContain(status);
  });

  it("defines unique canonical categories without duplicate Sports entry", () => {
    expect(new Set(CLUB_CATEGORIES).size).toBe(CLUB_CATEGORIES.length);
    expect(CLUB_CATEGORIES).toContain("Sports & Fitness");
    expect(CLUB_CATEGORIES).not.toContain("Sports");
    expect(CLUB_CAMPUSES).toEqual(["Main", "Health Sciences"]);
  });
});
