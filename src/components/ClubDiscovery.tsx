"use client";

import { useEffect, useState } from "react";
import { ClubCard } from "@/components/ClubCard";
import {
  clubsDiscoveryAdapter,
  type ClubsDiscoveryAdapter,
} from "@/lib/clubs-adapter";
import type {
  Club,
  ClubDiscoveryFilters,
  ClubFilterOptions,
} from "@/types/club";

export interface ClubDiscoveryProps {
  adapter?: ClubsDiscoveryAdapter;
}

const EMPTY_FILTERS: Required<ClubDiscoveryFilters> = {
  q: "",
  category: "",
  department: "",
  campus: "",
};

const EMPTY_OPTIONS: ClubFilterOptions = {
  categories: [],
  departments: [],
  campuses: [],
};

export function ClubDiscovery({
  adapter = clubsDiscoveryAdapter,
}: ClubDiscoveryProps) {
  const [filters, setFilters] =
    useState<Required<ClubDiscoveryFilters>>(EMPTY_FILTERS);
  const [options, setOptions] = useState<ClubFilterOptions>(EMPTY_OPTIONS);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState<number>(0);

  const hasActiveFilters = Boolean(
    filters.q.trim() || filters.category || filters.department || filters.campus,
  );

  useEffect(() => {
    let cancelled = false;

    async function loadOptions() {
      try {
        const nextOptions = await adapter.getFilterOptions();
        if (!cancelled) {
          setOptions(nextOptions);
        }
      } catch {
        // Filter options remain gracefully empty if the catalog call fails.
      }
    }

    loadOptions();
    return () => {
      cancelled = true;
    };
  }, [adapter, retryToken]);

  useEffect(() => {
    let cancelled = false;

    async function loadClubs() {
      setIsLoading(true);
      setError(null);

      try {
        const nextClubs = await adapter.listPublishedClubs(filters);
        if (!cancelled) {
          setClubs(nextClubs);
        }
      } catch {
        if (!cancelled) {
          setClubs([]);
          setError("Unable to load campus clubs right now. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadClubs();
    return () => {
      cancelled = true;
    };
  }, [adapter, filters, retryToken]);

  function resetFilters() {
    setFilters(EMPTY_FILTERS);
  }

  return (
    <section
      id="clubs"
      aria-labelledby="clubs-directory-heading"
      className="border-t border-slate-200 py-12"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="clubs-directory-heading"
            className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl"
          >
            Explore student clubs
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Browse published organizations by interest, department, or campus.
          </p>
        </div>

        {!isLoading && !error ? (
          <p
            aria-live="polite"
            className="text-sm font-medium text-slate-600"
          >
            {clubs.length === 1
              ? "1 published club"
              : `${clubs.length} published clubs`}
          </p>
        ) : null}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label
            htmlFor="club-search"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Search
          </label>
          <input
            id="club-search"
            name="q"
            type="search"
            value={filters.q}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, q: event.target.value }))
            }
            placeholder="Search name or description"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="club-category"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Category
          </label>
          <select
            id="club-category"
            name="category"
            value={filters.category}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, category: event.target.value }))
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          >
            <option value="">All categories</option>
            {options.categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="club-department"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Department
          </label>
          <select
            id="club-department"
            name="department"
            value={filters.department}
            onChange={(event) =>
              setFilters((prev) => ({
                ...prev,
                department: event.target.value,
              }))
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          >
            <option value="">All departments</option>
            {options.departments.map((department) => (
              <option key={department} value={department}>
                {department}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="club-campus"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-700"
          >
            Campus
          </label>
          <select
            id="club-campus"
            name="campus"
            value={filters.campus}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, campus: event.target.value }))
            }
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
          >
            <option value="">All campuses</option>
            {options.campuses.map((campus) => (
              <option key={campus} value={campus}>
                {campus}
              </option>
            ))}
          </select>
        </div>
      </div>

      {hasActiveFilters ? (
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={resetFilters}
            className="text-sm font-semibold text-indigo-700 hover:text-indigo-800 hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : null}

      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          <span className="sr-only">Loading published clubs...</span>
          {[1, 2, 3].map((slot) => (
            <div
              key={slot}
              aria-hidden="true"
              className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center"
        >
          <p className="text-sm font-medium text-rose-900">{error}</p>
          <button
            type="button"
            onClick={() => setRetryToken((count) => count + 1)}
            className="mt-4 rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-rose-800"
          >
            Try again
          </button>
        </div>
      ) : clubs.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
          <h3 className="text-base font-semibold text-slate-900">
            No matching clubs found
          </h3>
          <p className="mt-1 text-sm text-slate-600">
            {hasActiveFilters
              ? "Try broadening your search or clearing one or more filters."
              : "No published student clubs are available in the directory yet."}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {clubs.map((club) => (
            <ClubCard key={club.id} club={club} />
          ))}
        </div>
      )}
    </section>
  );
}
