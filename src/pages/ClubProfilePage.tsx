import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import type { Club } from "@/types/club";
import type { MembershipStatus } from "@/types/membership";
import { NotFoundPage } from "./NotFoundPage";

interface ClubProfilePayload {
  club?: Club;
  viewer?: {
    isOwner?: boolean;
    membershipStatus?: MembershipStatus | null;
  };
  error?: { message?: string };
}

export function ClubProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { user, status: authStatus } = useAuth();
  const [club, setClub] = useState<Club | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [membershipStatus, setMembershipStatus] =
    useState<MembershipStatus | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      return;
    }

    let cancelled = false;

    async function loadClub() {
      setIsLoading(true);
      setError(null);
      setNotFound(false);

      try {
        const response = await fetch(`/api/clubs/${encodeURIComponent(id!)}`, {
          credentials: "include",
        });

        if (response.status === 404) {
          if (!cancelled) {
            setNotFound(true);
          }
          return;
        }

        const payload = (await response.json().catch(() => null)) as
          | ClubProfilePayload
          | null;

        if (!response.ok || !payload?.club) {
          if (!cancelled) {
            setError(payload?.error?.message ?? "Unable to load club profile.");
          }
          return;
        }

        if (!cancelled) {
          setClub(payload.club);
          setIsOwner(Boolean(payload.viewer?.isOwner));
          setMembershipStatus(payload.viewer?.membershipStatus ?? null);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load club profile right now.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadClub();
    return () => {
      cancelled = true;
    };
  }, [id, user?.id]);

  if (!id || notFound) {
    return <NotFoundPage />;
  }

  const isStudent = authStatus === "authenticated" && user?.role === "student";
  const isOfficer =
    authStatus === "authenticated" && user?.role === "club_officer";

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
        <Navbar />

        <div className="mt-8">
          <Link
            to="/clubs"
            className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-800"
          >
            ← Back to club directory
          </Link>
        </div>

        {isLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-6 h-80 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
          >
            <span className="sr-only">Loading club profile...</span>
          </div>
        ) : error ? (
          <section
            role="alert"
            className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800"
          >
            {error}
          </section>
        ) : club ? (
          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="bg-indigo-700 px-6 py-10 sm:px-10">
              <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white">
                {club.category}
              </span>

              <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {club.name}
              </h1>

              {club.department ? (
                <p className="mt-3 text-sm font-medium text-indigo-100">
                  {club.department}
                </p>
              ) : null}

              {club.campus ? (
                <p className="mt-1 text-sm text-indigo-100">
                  {club.campus} Campus
                </p>
              ) : null}
            </div>

            <div className="space-y-8 p-6 sm:p-10">
              <section>
                <h2 className="text-xl font-semibold text-slate-950">
                  About This Club
                </h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                  {club.description}
                </p>
              </section>

              {club.membershipInfo ? (
                <section className="border-t border-slate-100 pt-6">
                  <h2 className="text-xl font-semibold text-slate-950">
                    Membership Information
                  </h2>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                    {club.membershipInfo}
                  </p>
                </section>
              ) : null}

              {club.contactDetails ? (
                <section className="border-t border-slate-100 pt-6">
                  <h2 className="text-xl font-semibold text-slate-950">
                    Contact Information
                  </h2>
                  <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-slate-600">
                    {club.contactDetails}
                  </p>
                </section>
              ) : null}

              <section className="border-t border-slate-100 pt-6">
                <h2 className="text-xl font-semibold text-slate-950">
                  Join This Club
                </h2>

                <div className="mt-4">
                  {isOfficer ? (
                    <div className="space-y-3 text-sm text-slate-600">
                      <p>
                        Membership requests are available for student accounts.
                      </p>
                      {isOwner ? (
                        <div className="flex flex-wrap gap-3">
                          <Link
                            to={`/clubs/${club.id}/edit`}
                            className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-800 hover:bg-slate-50"
                          >
                            Edit Profile
                          </Link>
                          <Link
                            to={`/clubs/${club.id}/members`}
                            className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
                          >
                            Manage Members
                          </Link>
                        </div>
                      ) : null}
                    </div>
                                 ) : (
                    <p className="text-sm text-slate-600">
                      Membership requests will be available when the
                      membership interface is integrated.
                    </p>
                  )}
                </div>
              </section>
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}
export default ClubProfilePage;
