import Link from "next/link";
import { connection } from "next/server";
import { auth } from "@/auth";
import { OfficerClubDashboard, type ManagedClub } from "@/components/OfficerClubDashboard";
import { Navbar } from "@/components/Navbar";
import { connectToDatabase } from "@/lib/database";
import Club from "@/lib/models/club";
import MembershipModel from "@/lib/models/membership";
import type { ClubStatus } from "@/lib/club-constants";

export const instant = false;

type DashboardClubDocument = {
  _id: { toString(): string };
  name: string;
  category: string;
  status: ClubStatus;
};

type PendingRequestCount = {
  _id: { toString(): string } | string;
  count: number;
};

export default async function ClubOfficerDashboardPage() {
  await connection();
  const session = await auth();

  if (!session?.user?.id) {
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
              href="/login"
              className="mt-5 inline-flex rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
            >
              Sign In
            </Link>
          </section>
        </div>
      </main>
    );
  }

  if (session.user.role !== "club_officer") {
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

  await connectToDatabase();
  const clubDocs = (await Club.find({ ownerId: session.user.id })
    .sort({ updatedAt: -1 })
    .lean()) as unknown as DashboardClubDocument[];

  const pendingRequestCounts: PendingRequestCount[] =
    clubDocs.length === 0
      ? []
      : await MembershipModel.aggregate<PendingRequestCount>([
          {
            $match: {
              clubId: { $in: clubDocs.map((club) => club._id) },
              status: "pending",
            },
          },
          { $group: { _id: "$clubId", count: { $sum: 1 } } },
        ]);
  const countByClubId = new Map(
    pendingRequestCounts.map(({ _id, count }) => [String(_id), count]),
  );
  const clubs: ManagedClub[] = clubDocs.map((club) => {
    const id = club._id.toString();
    return {
      id,
      name: club.name,
      category: club.category,
      status: club.status,
      pendingRequestCount: countByClubId.get(id) ?? 0,
    };
  });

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
            href="/clubs/new"
            className="inline-flex w-fit rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Create a Club
          </Link>
        </div>
        <div className="mt-6">
          <OfficerClubDashboard clubs={clubs} />
        </div>
      </div>
    </main>
  );
}
