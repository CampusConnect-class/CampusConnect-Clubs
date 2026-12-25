import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useOptionalAuth } from "@/context/AuthContext";

export function Navbar() {
  const auth = useOptionalAuth();
  const navigate = useNavigate();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const user = auth?.user ?? null;
  const isAuthenticated = auth?.status === "authenticated" && Boolean(user);
  const userLabel = user?.name || user?.email;

  async function handleSignOut() {
    if (!auth) return;
    setIsSigningOut(true);
    try {
      await auth.logout();
      navigate("/");
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className="flex flex-col items-start gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <Link
        to="/"
        className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
      >
        <span
          aria-hidden="true"
          className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white"
        >
          C
        </span>
        <span className="text-lg font-semibold tracking-tight text-slate-950">
          CampusConnect
        </span>
      </Link>

      <nav
        aria-label="Primary"
        className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-5"
      >
        <Link
          to="/clubs"
          className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Discover Clubs
        </Link>

        {isAuthenticated ? (
          <>
            {user?.role === "club_officer" ? (
              <>
                <Link
                  to="/dashboard"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  Club Dashboard
                </Link>
                <Link
                  to="/clubs/new"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  Create Club
                </Link>
              </>
            ) : null}
            {user?.role === "student" ? (
              <Link
                to="/my-clubs"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                My Clubs
              </Link>
            ) : null}
            {userLabel ? (
              <span className="px-2 text-sm font-medium text-slate-600">
                {userLabel}
              </span>
            ) : null}
            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              aria-busy={isSigningOut}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSigningOut ? "Signing Out..." : "Sign Out"}
            </button>
          </>
        ) : (
          <Link
            to="/login"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Sign In
          </Link>
        )}
      </nav>
    </header>
  );
}
