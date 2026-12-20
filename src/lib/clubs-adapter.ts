
import { MOCK_CLUBS } from "@/lib/mock-clubs";
import type {
  Club,
  ClubDiscoveryFilters,
  ClubFilterOptions,
  ClubsResponse,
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
    if (value) values.add(value);
  }

  return Array.from(values).sort((a, b) => a.localeCompare(b));
}

export function filterPublishedClubs(
  clubs: readonly Club[],
  filters: ClubDiscoveryFilters = {},
): Club[] {
  const query = filters.q?.trim().toLowerCase() ?? "";
  const category = filters.category?.trim() ?? "";
  const department = filters.department?.trim() ?? "";
  const campus = filters.campus?.trim() ?? "";

  return clubs.filter((club) => {
    if (club.status !== "published") return false;

    if (
      query &&
      !club.name.toLowerCase().includes(query) &&
      !club.description.toLowerCase().includes(query)
    ) {
      return false;
    }

    if (category && club.category !== category) return false;
    if (department && club.department !== department) return false;
    if (campus && club.campus !== campus) return false;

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

export function createMockClubsAdapter(
  clubs: readonly Club[] = MOCK_CLUBS,
): ClubsDiscoveryAdapter {
  return {
    async listPublishedClubs(filters?: ClubDiscoveryFilters) {
      return filterPublishedClubs(clubs, filters);
    },

    async getFilterOptions() {
      return extractClubFilterOptions(clubs);
    },
  };
}

function buildQueryString(filters: ClubDiscoveryFilters = {}): string {
  const params = new URLSearchParams();

  for (const key of ["q", "category", "department", "campus"] as const) {
    const value = filters[key]?.trim();
    if (value) params.set(key, value);
  }

  const query = params.toString();
  return query ? `?${query}` : "";
}

export function createApiClubsAdapter(
  fetcher?: typeof fetch,
): ClubsDiscoveryAdapter {
  async function getClubs(
    filters: ClubDiscoveryFilters = {},
  ): Promise<Club[]> {
    const request = fetcher ?? globalThis.fetch;

    if (!request) {
      throw new Error("Fetch is not available.");
    }

    const response = await request(
      `/api/clubs${buildQueryString(filters)}`,
    );

    if (!response.ok) {
      throw new Error("Unable to load clubs.");
    }

    const data = (await response.json()) as ClubsResponse;

    if (!data || !Array.isArray(data.clubs)) {
      throw new Error("Invalid clubs API response.");
    }

    return filterPublishedClubs(data.clubs, filters);
  }

  return {
    listPublishedClubs: getClubs,

    async getFilterOptions(): Promise<ClubFilterOptions> {
      const clubs = await getClubs();
      return extractClubFilterOptions(clubs);
    },
  };
}

export const clubsDiscoveryAdapter = createApiClubsAdapter();
