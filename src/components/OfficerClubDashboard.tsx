"use client";

import Link from "next/link";
import { useState } from "react";
import type { ClubStatus } from "@/lib/club-constants";

export interface ManagedClub {
  id: string;
  name: string;
  category: string;
  status: ClubStatus;
  pendingRequestCount: number;
}

interface OfficerClubDashboardProps {
  clubs: ManagedClub[];
}

const STATUS_LABELS: Record<ClubStatus, string> = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
};

export function OfficerClubDashboard({
  clubs: initialClubs,
}: OfficerClubDashboardProps) {
  const [clubs, setClubs] = useState(initialClubs);
  const [updatingClubId, setUpdatingClubId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    clubId: string;
    message: string;
    isError: boolean;
  } | null>(null);

  async function changeStatus(club: ManagedClub, status: "published" | "archived") {
    setFeedback(null);
    setUpdatingClubId(club.id);

    try {
      const response = await fetch(`/api/clubs/${club.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const payload = (await response.json().catch(() => null)) as
        | { club?: { status?: ClubStatus }; error?: { message?: string } }
        | null;

      if (!response.ok) {
        setFeedback({
          clubId: club.id,
          message: payload?.error?.message ?? "Unable to update club status.",
          isError: true,
        });
        return;
      }

      if (payload?.club?.status !== status) {
        setFeedback({
          clubId: club.id,
          message: "The club was updated, but no matching status was returned.",
          isError: true,
        });
        return;
      }

      setClubs((current) =>
        current.map((item) =>
          item.id === club.id ? { ...item, status } : item,
        ),
      );
      setFeedback({
        clubId: club.id,
        message: `${club.name} is now ${STATUS_LABELS[status].toLowerCase()}.`,
        isError: false,
      });
    } catch {
      setFeedback({
        clubId: club.id,
        message: "Network error while updating club status.",
        isError: true,
      });
    } finally {
      setUpdatingClubId(null);
    }
  }

  return (
    <section aria-label="Your clubs">
      {clubs.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">
            You have not created any clubs yet
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Create a club profile to begin managing your organization.
          </p>
          <Link
            href="/clubs/new"
            className="mt-5 inline-flex rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Create a Club
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {clubs.map((club) => {
            const nextStatus =
              club.status === "draft"
                ? "published"
                : club.status === "published"
                  ? "archived"
                  : null;

            return (
              <li
                key={club.id}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950">
                      {club.name}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      {club.category}
                    </p>
                  </div>
                  <span className="inline-flex w-fit rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700">
                    {STATUS_LABELS[club.status]}
                  </span>
                </div>

                <p className="mt-4 text-sm text-slate-700">
                  Pending membership requests:{" "}
                  <span className="font-semibold">{club.pendingRequestCount}</span>
                </p>

                {feedback?.clubId === club.id ? (
                  <p
                    className="mt-4 text-sm"
                    role={feedback.isError ? "alert" : "status"}
                  >
                    {feedback.message}
                  </p>
                ) : null}

                <div className="mt-5 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                  <Link
                    href={`/clubs/${club.id}/edit`}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Edit Profile
                  </Link>
                  <Link
                    href={`/clubs/${club.id}/members`}
                    className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    Manage Members
                  </Link>
                  {nextStatus ? (
                    <button
                      type="button"
                      onClick={() => changeStatus(club, nextStatus)}
                      disabled={updatingClubId !== null}
                      aria-busy={updatingClubId === club.id}
                      className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updatingClubId === club.id
                        ? "Updating..."
                        : nextStatus === "published"
                          ? "Publish Club"
                          : "Archive Club"}
                    </button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
