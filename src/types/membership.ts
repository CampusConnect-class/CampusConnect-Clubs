export const MEMBERSHIP_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "withdrawn",
  "left",
] as const;

export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];

export type MembershipReviewStatus = "approved" | "rejected";

export interface Membership {
  id: string;
  clubId: string;
  clubName: string;
  status: MembershipStatus;
  requestedAt: string;
  respondedAt: string | null;
  reason?: string;
}

export interface ClubMember {
  id: string;
  name: string;
  joinedAt: string;
}
