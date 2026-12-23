"use client";

import { useContext, useState } from "react";
import Link from "next/link";
import { SessionContext, signOut } from "next-auth/react";

export function Navbar() {
  const sessionContext = useContext(SessionContext);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const session = sessionContext?.data;
  const isAuthenticated =
    sessionContext?.status === "authenticated" && Boolean(session?.user);
  const userLabel = session?.user?.name || session?.user?.email;

  async function handleSignOut() {
    setIsSigningOut(true);
    try {
      await signOut({ redirectTo: "/" });
    } finally {
      setIsSigningOut(false);
    }
  }

  return (
    <header className="flex flex-col items-start gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <Link
        href="/"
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
          href="/clubs"
          className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Discover Clubs
        </Link>

        {isAuthenticated ? (
          <>
            {session?.user?.role === "club_officer" ? (
              <>
                <Link
                  href="/dashboard"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  Club Dashboard
                </Link>
                <Link
                  href="/clubs/new"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
                >
                  Create Club
                </Link>
              </>
            ) : null}
            {session?.user?.role === "student" ? (
              <Link
                href="/my-clubs"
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
            href="/login"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Sign In
          </Link>
        )}
      </nav>
    </header>
  );
}
