export const USER_ROLES = ["student", "club_officer"] as const;

export type UserRole = (typeof USER_ROLES)[number];
