"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Membership, MembershipStatus } from "@/types/membership";

const STATUS_LABELS: Record<MembershipStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
  left: "Left",
};

const STATUS_STYLES: Record<MembershipStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rejected: "border-red-200 bg-red-50 text-red-700",
  withdrawn: "border-slate-200 bg-slate-100 text-slate-700",
  left: "border-slate-200 bg-slate-100 text-slate-700",
};

function formatDate(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/** Displays the signed-in student's club memberships and requests with loading, empty, and error states. */
export function MyClubsList() {
  const [memberships, setMemberships] = useState<Membership[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function loadMemberships() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/my-clubs");
        const payload = (await response.json().catch(() => null)) as {
          memberships?: Membership[];
          error?: { message?: string };
        } | null;

        if (!response.ok || !Array.isArray(payload?.memberships)) {
          if (!cancelled) {
            setError(
              payload?.error?.message ??
                "Unable to load your memberships right now.",
            );
          }
          return;
        }

        if (!cancelled) {
          setMemberships(payload.memberships);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load your memberships right now.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadMemberships();
    return () => {
      cancelled = true;
    };
  }, [retryToken]);

  if (isLoading) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-600 shadow-sm"
      >
        Loading your clubs and membership requests...
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800"
      >
        <p className="font-medium">{error}</p>
        <button
          type="button"
          onClick={() => setRetryToken((count) => count + 1)}
          className="mt-4 rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-800 transition-colors hover:bg-red-100"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (memberships.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">
          No club memberships yet
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Explore published campus clubs and submit a request to join.
        </p>
        <Link
          href="/#clubs"
          className="mt-5 inline-flex rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
        >
          Browse Clubs
        </Link>
      </section>
    );
  }

  return (
    <ul className="space-y-4">
      {memberships.map((membership) => (
        <li
          key={membership.id}
          className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <h2 className="text-lg font-semibold text-slate-950">
              {membership.clubName}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Requested {formatDate(membership.requestedAt)}
              {membership.respondedAt
                ? ` · Updated ${formatDate(membership.respondedAt)}`
                : ""}
            </p>
          </div>

          <span
            className={`inline-flex w-fit items-center rounded-full border px-3 py-1 text-xs font-semibold ${STATUS_STYLES[membership.status]}`}
          >
            {STATUS_LABELS[membership.status]}
          </span>
        </li>
      ))}
    </ul>
  );
}
