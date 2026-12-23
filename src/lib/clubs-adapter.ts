
import { MOCK_CLUBS } from "@/lib/mock-clubs";
import type {
  Club,
  ClubDiscoveryFilters,
  ClubFilterOptions,
  ClubListing,
  ClubsResponse,
} from "@/types/club";

export interface ClubsDiscoveryAdapter {
  listPublishedClubs(
    filters?: ClubDiscoveryFilters,
    page?: number,
    pageSize?: number,
  ): Promise<ClubListing>;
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
    if (
      campus &&
      club.campus !== campus &&
      !(campus === "Main" && club.campus === "North")
    ) {
      return false;
    }

    return true;
  });
}

export function extractClubFilterOptions(
  clubs: readonly Club[],
): ClubFilterOptions {
  const published = filterPublishedClubs(clubs);
  const campuses = collectUniqueSorted(published, (club) =>
    club.campus === "North" ? "Main" : club.campus,
  );

  return {
    categories: collectUniqueSorted(published, (club) => club.category),
    departments: collectUniqueSorted(published, (club) => club.department),
    campuses: campuses.filter((campus) => campus !== "North"),
  };
}

function getPagination(
  total: number,
  page: number,
  pageSize: number,
): ClubListing["pagination"] {
  return {
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize),
  };
}

export function createMockClubsAdapter(
  clubs: readonly Club[] = MOCK_CLUBS,
): ClubsDiscoveryAdapter {
  return {
    async listPublishedClubs(filters = {}, page = 1, pageSize = 12) {
      const filtered = filterPublishedClubs(clubs, filters);
      const start = (page - 1) * pageSize;
      return {
        clubs: filtered.slice(start, start + pageSize),
        pagination: getPagination(filtered.length, page, pageSize),
      };
    },

    async getFilterOptions() {
      return extractClubFilterOptions(clubs);
    },
  };
}

function buildQueryString(
  filters: ClubDiscoveryFilters = {},
  page = 1,
  pageSize = 12,
): string {
  const params = new URLSearchParams();

  for (const key of ["q", "category", "department", "campus"] as const) {
    const value = filters[key]?.trim();
    if (value) params.set(key, value);
  }

  params.set("page", String(page));
  params.set("pageSize", String(pageSize));
  return `?${params.toString()}`;
}

export function createApiClubsAdapter(
  fetcher?: typeof fetch,
): ClubsDiscoveryAdapter {
  async function getClubs(
    filters: ClubDiscoveryFilters = {},
    page = 1,
    pageSize = 12,
  ): Promise<ClubListing> {
    const request = fetcher ?? globalThis.fetch;

    if (!request) {
      throw new Error("Fetch is not available.");
    }

    const response = await request(
      `/api/clubs${buildQueryString(filters, page, pageSize)}`,
    );

    if (!response.ok) {
      throw new Error("Unable to load clubs.");
    }

    const data = (await response.json()) as ClubsResponse;

    if (
      !data ||
      !Array.isArray(data.clubs) ||
      !data.pagination ||
      !Number.isInteger(data.pagination.page) ||
      !Number.isInteger(data.pagination.pageSize) ||
      !Number.isInteger(data.pagination.total) ||
      !Number.isInteger(data.pagination.totalPages)
    ) {
      throw new Error("Invalid clubs API response.");
    }

    return {
      clubs: filterPublishedClubs(data.clubs, filters),
      pagination: data.pagination,
    };
  }

  return {
    listPublishedClubs: getClubs,

    async getFilterOptions(): Promise<ClubFilterOptions> {
      const request = fetcher ?? globalThis.fetch;

      if (!request) {
        throw new Error("Fetch is not available.");
      }

      const response = await request("/api/clubs/options");
      if (!response.ok) {
        throw new Error("Unable to load club filter options.");
      }

      const data = (await response.json()) as {
        options?: ClubFilterOptions;
      };
      if (
        !data?.options ||
        !Array.isArray(data.options.categories) ||
        !Array.isArray(data.options.departments) ||
        !Array.isArray(data.options.campuses)
      ) {
        throw new Error("Invalid club filter options API response.");
      }

      return data.options;
    },
  };
}

export const clubsDiscoveryAdapter = createApiClubsAdapter();
