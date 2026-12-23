export const CLUB_STATUSES = ["draft", "published", "archived"] as const;

export type ClubStatus = (typeof CLUB_STATUSES)[number];

export const CLUB_CATEGORIES = [
  "Academic",
  "Arts & Culture",
  "Career & Professional Development",
  "Community Service",
  "Cultural & Identity",
  "Environment & Sustainability",
  "Health & Wellness",
  "Leadership",
  "Media & Publications",
  "Recreation",
  "Religious & Spiritual",
  "Sports & Fitness",
  "Technology",
  "Other",
] as const;

export const CLUB_CAMPUSES = ["Main", "Health Sciences"] as const;

export const MEMBERSHIP_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "withdrawn",
  "left",
] as const;

export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];
