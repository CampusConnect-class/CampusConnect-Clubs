import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { auth } from "@/auth";
import { CreateClubForm } from "@/components/CreateClubForm";
import { Navbar } from "@/components/Navbar";

export async function NewClubGate() {
  await connection();
  const session = await auth();

  if (!session?.user?.id) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h2 className="text-xl font-semibold text-slate-950">
          Sign in required
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Please sign in with a club officer account to create a new club
          profile.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Sign In
        </Link>
      </section>
    );
  }

  if (session.user.role !== "club_officer") {
    return (
      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-8">
        <h2 className="text-xl font-semibold text-slate-950">
          Club officer access required
        </h2>
        <p className="mt-2 text-sm text-slate-700">
          Only club officer accounts can create and manage organization
          profiles.
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
        >
          Back to directory
        </Link>
      </section>
    );
  }

  return <CreateClubForm />;
}

export default function NewClubPage() {
  return (
    <div className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
        <Navbar />

        <main className="mt-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold tracking-tight text-slate-950">
              Create a Club Profile
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              New club profiles are saved as drafts owned by the signed-in club
              officer until published.
            </p>
          </div>

          <Suspense
            fallback={
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-600 shadow-sm">
                Checking account access...
              </div>
            }
          >
            <NewClubGate />
          </Suspense>
        </main>
      </div>
    </div>
  );
}
