"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Navbar } from "@/components/Navbar";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
        <Navbar />

        <section
          role="alert"
          className="mt-12 rounded-2xl border border-rose-200 bg-white p-8 text-center shadow-sm sm:p-12"
        >
          <p className="text-sm font-semibold uppercase tracking-wide text-rose-700">
            Something went wrong
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">
            We couldn&apos;t load this page
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
            An unexpected error interrupted this request. You can try again or
            head back to the club directory.
          </p>
          {digest ? (
            <p className="mt-2 text-xs text-slate-500">
              Reference ID: {digest}
            </p>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => retry()}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Try again
            </button>
            <Link
              href="/clubs"
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Browse clubs
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Back to home
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
