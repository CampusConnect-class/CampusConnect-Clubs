import { MOCK_CLUBS } from "@/lib/mock-clubs";
import type {
  Club,
  ClubDiscoveryFilters,
  ClubFilterOptions,
} from "@/types/club";

export interface ClubsDiscoveryAdapter {
  listPublishedClubs(filters?: ClubDiscoveryFilters): Promise<Club[]>;
  getFilterOptions(): Promise<ClubFilterOptions>;
}

function collectUniqueSorted(
  clubs: readonly Club[],
  selector: (club: Club) => string | undefined,
): string[] {
  const values = new Set<string>();
  for (const club of clubs) {
    const value = selector(club)?.trim();
    if (value) {
      values.add(value);
    }
  }
  return Array.from(values).sort((a, b) => a.localeCompare(b));
}

/**
 * Filters public clubs according to the GET /api/clubs query contract:
 * only published clubs are returned; `q` matches name/description
 * case-insensitively; category, department, and campus are exact filters.
 */
export function filterPublishedClubs(
  clubs: readonly Club[],
  filters: ClubDiscoveryFilters = {},
): Club[] {
  const query = filters.q?.trim().toLowerCase() ?? "";
  const category = filters.category?.trim() ?? "";
  const department = filters.department?.trim() ?? "";
  const campus = filters.campus?.trim() ?? "";

  return clubs.filter((club) => {
    if (club.status !== "published") {
      return false;
    }

    if (query) {
      const matchesText =
        club.name.toLowerCase().includes(query) ||
        club.description.toLowerCase().includes(query);
      if (!matchesText) {
        return false;
      }
    }

    if (category && club.category !== category) {
      return false;
    }

    if (department && club.department !== department) {
      return false;
    }

    if (campus && club.campus !== campus) {
      return false;
    }

    return true;
  });
}

export function extractClubFilterOptions(
  clubs: readonly Club[],
): ClubFilterOptions {
  const published = filterPublishedClubs(clubs);
  return {
    categories: collectUniqueSorted(published, (club) => club.category),
    departments: collectUniqueSorted(published, (club) => club.department),
    campuses: collectUniqueSorted(published, (club) => club.campus),
  };
}

/**
 * Creates a replaceable discovery adapter over a typed club collection.
 * Swapping to GET /api/clubs later requires replacing only this adapter.
 */
export function createMockClubsAdapter(
  clubs: readonly Club[] = MOCK_CLUBS,
): ClubsDiscoveryAdapter {
  return {
    async listPublishedClubs(filters?: ClubDiscoveryFilters): Promise<Club[]> {
      return filterPublishedClubs(clubs, filters);
    },
    async getFilterOptions(): Promise<ClubFilterOptions> {
      return extractClubFilterOptions(clubs);
    },
  };
}

export const clubsDiscoveryAdapter = createMockClubsAdapter();
