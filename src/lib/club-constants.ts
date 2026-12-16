export const CLUB_STATUSES = ["draft", "published", "archived"] as const;

export type ClubStatus = (typeof CLUB_STATUSES)[number];

export const MEMBERSHIP_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "withdrawn",
  "left",
] as const;

export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];
