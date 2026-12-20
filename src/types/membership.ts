export const MEMBERSHIP_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "withdrawn",
  "left",
] as const;

export type MembershipStatus = (typeof MEMBERSHIP_STATUSES)[number];

export interface Membership {
  id: string;
  clubId: string;
  clubName: string;
  status: MembershipStatus;
  requestedAt: string;
  respondedAt: string | null;
}

