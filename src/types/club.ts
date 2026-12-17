import type { ClubStatus } from "@/lib/club-constants";

/**
 * Public club representation aligned with docs/API-CONTRACTS.md.
 * Omits private fields such as ownerId.
 */
export interface Club {
  id: string;
  name: string;
  description: string;
  category: string;
  department?: string;
  campus?: string;
  contactDetails?: string;
  membershipInfo?: string;
  status: ClubStatus;
  createdAt: string;
  updatedAt: string;
}

/**
 * Query parameters supported by GET /api/clubs.
 */
export interface ClubDiscoveryFilters {
  q?: string;
  category?: string;
  department?: string;
  campus?: string;
}

export interface ClubsResponse {
  clubs: Club[];
}

export interface ClubFilterOptions {
  categories: string[];
  departments: string[];
  campuses: string[];
}
