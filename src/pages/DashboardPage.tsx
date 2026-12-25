import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import {
  OfficerClubDashboard,
  type ManagedClub,
} from "@/components/OfficerClubDashboard";
import { useAuth } from "@/context/AuthContext";

export function DashboardPage() {
  const { user, status } = useAuth();
  const [clubs, setClubs] = useState<ManagedClub[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    if (status !== "authenticated" || !user || user.role !== "club_officer") {
      return;
    }

    let cancelled = false;

    async function loadClubs() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/officer/clubs", {
          credentials: "include",
        });
        const payload = (await response.json().catch(() => null)) as {
          clubs?: ManagedClub[];
          error?: { message?: string };
        } | null;

        if (!response.ok || !Array.isArray(payload?.clubs)) {
          if (!cancelled) {
            setError(
              payload?.error?.message ?? "Unable to load your clubs right now.",
            );
          }
          return;
        }

        if (!cancelled) {
          setClubs(payload.clubs);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load your clubs right now.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadClubs();
    return () => {
      cancelled = true;
    };
  }, [status, user, retryToken]);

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
              Sign in with a club officer account to manage your clubs.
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
            <p className="mt-2 text-sm text-slate-700">
              Only club officers can access this dashboard.
            </p>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <Navbar />
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-indigo-700">
              Club Officer
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
              Club Dashboard
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Manage your club profiles and see pending membership requests.
            </p>
          </div>
          <Link
            to="/clubs/new"
            className="inline-flex w-fit rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Create a Club
          </Link>
        </div>
        <div className="mt-6">
          {isLoading ? (
            <div
              role="status"
              className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-600 shadow-sm"
            >
              Loading your clubs...
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800"
            >
              <p>{error}</p>
              <button
                type="button"
                onClick={() => setRetryToken((count) => count + 1)}
                className="mt-4 rounded-lg border border-rose-300 bg-white px-4 py-2 text-sm font-semibold text-rose-800"
              >
                Try Again
              </button>
            </div>
          ) : (
            <OfficerClubDashboard clubs={clubs} />
          )}
        </div>
      </div>
    </main>
  );
}
export default DashboardPage;
