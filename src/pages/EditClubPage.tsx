import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { EditClubForm } from "@/components/EditClubForm";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import type { Club } from "@/types/club";
import { NotFoundPage } from "./NotFoundPage";

export function EditClubPage() {
  const { id } = useParams<{ id: string }>();
  const { user, status } = useAuth();
  const [club, setClub] = useState<Club | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status !== "authenticated" || !user || user.role !== "club_officer" || !id) {
      return;
    }

    let cancelled = false;

    async function loadClub() {
      setIsLoading(true);
      setError(null);
      setNotFound(false);

      try {
        const response = await fetch(
          `/api/officer/clubs/${encodeURIComponent(id!)}`,
          { credentials: "include" },
        );

        if (response.status === 404) {
          if (!cancelled) setNotFound(true);
          return;
        }

        const payload = (await response.json().catch(() => null)) as {
          club?: Club;
          error?: { message?: string };
        } | null;

        if (!response.ok || !payload?.club) {
          if (!cancelled) {
            setError(payload?.error?.message ?? "Unable to load club profile.");
          }
          return;
        }

        if (!cancelled) {
          setClub(payload.club);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load club profile right now.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void loadClub();
    return () => {
      cancelled = true;
    };
  }, [id, status, user]);

  if (status === "loading") {
    return (
      <main className="min-h-screen bg-slate-50">
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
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
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
          <Navbar />
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-8">
            <h1 className="text-2xl font-bold text-slate-950">
              Sign in required
            </h1>
            <Link
              to="/login"
              className="mt-5 inline-block rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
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
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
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
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
        <Navbar />
        <h1 className="mt-8 text-3xl font-bold tracking-tight text-slate-950">
          Edit Club Profile
        </h1>
        <div className="mt-6">
          {isLoading ? (
            <div
              role="status"
              className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-600 shadow-sm"
            >
              Loading club profile...
            </div>
          ) : error ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800"
            >
              {error}
            </div>
          ) : club ? (
            <EditClubForm club={club} />
          ) : null}
        </div>
      </div>
    </main>
  );
}
export default EditClubPage;
