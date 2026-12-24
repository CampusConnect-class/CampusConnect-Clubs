import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import {
  OfficerMembershipManager,
  type PendingMembershipRequest,
} from "@/components/OfficerMembershipManager";
import { useAuth } from "@/context/AuthContext";
import { NotFoundPage } from "./NotFoundPage";

export function ClubMembersPage() {
  const { id } = useParams<{ id: string }>();
  const { user, status } = useAuth();
  const [clubName, setClubName] = useState("");
  const [requests, setRequests] = useState<PendingMembershipRequest[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status !== "authenticated" || !user || user.role !== "club_officer" || !id) {
      return;
    }

    let cancelled = false;

    async function loadRequests() {
      setIsLoading(true);
      setError(null);
      setNotFound(false);

      try {
        const response = await fetch(
          `/api/officer/clubs/${encodeURIComponent(id!)}/requests`,
          { credentials: "include" },
        );

        if (response.status === 404) {
          if (!cancelled) setNotFound(true);
          return;
        }

        const payload = (await response.json().catch(() => null)) as {
          clubName?: string;
          requests?: PendingMembershipRequest[];
          error?: { message?: string };
        } | null;

        if (!response.ok || !Array.isArray(payload?.requests)) {
          if (!cancelled) {
            setError(
              payload?.error?.message ?? "Unable to load membership requests.",
            );
          }
          return;
        }

        if (!cancelled) {
          setClubName(payload.clubName ?? "");
          setRequests(payload.requests);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load membership requests right now.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadRequests();
    return () => {
      cancelled = true;
    };
  }, [id, status, user]);

  if (status === "loading") {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <Navbar />
          <p role="status" className="mt-8 text-sm text-slate-600">
            Checking account access...
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <Navbar />
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-8">
            <h1 className="text-2xl font-bold text-slate-950">
              Sign in required
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Sign in with the owning club officer account to manage members.
            </p>
            <Link
              to="/login"
              className="mt-5 inline-flex rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Sign In
            </Link>
          </section>
        </div>
      </main>
    );
  }

  if (user.role !== "club_officer") {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
          <Navbar />
          <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-8">
            <h1 className="text-2xl font-bold text-slate-950">
              Club officer access required
            </h1>
          </section>
        </div>
      </main>
    );
  }

  if (!id || notFound) {
    return <NotFoundPage />;
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <Navbar />
        <div className="mt-8">
          <Link
            to="/dashboard"
            className="text-sm font-medium text-indigo-700 hover:text-indigo-900"
          >
            Back to Dashboard
          </Link>
          <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-indigo-700">
            Club Officer
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
            {clubName ? `${clubName} Members` : "Club Members"}
          </h1>
        </div>
        <div className="mt-8">
          {isLoading ? (
            <p role="status" className="text-sm text-slate-600">
              Loading membership requests...
            </p>
          ) : error ? (
            <div
              role="alert"
              className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800"
            >
              {error}
            </div>
          ) : (
            <OfficerMembershipManager clubId={id!} requests={requests} />
          )}
        </div>
      </div>
    </main>
  );
}
export default ClubMembersPage;
