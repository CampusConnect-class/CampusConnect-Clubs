
import Link from "next/link";
import { auth, signOut } from "@/auth";

export async function Navbar() {
  const session = await auth();

  return (
    <header className="flex flex-col items-start gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <Link href="/" className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white">
          C
        </span>
        <span className="text-lg font-semibold text-slate-950">
          CampusConnect
        </span>
      </Link>

      <nav aria-label="Primary" className="flex flex-wrap items-center gap-4">
        <Link href="/#clubs" className="text-sm font-medium text-slate-700">
          Discover Clubs
        </Link>

        {session?.user ? (
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <button
              type="submit"
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Sign Out
            </button>
          </form>
        ) : (
          <Link
            href="/login"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Sign In
          </Link>
        )}
      </nav>
    </header>
  );
}
