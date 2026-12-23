import mongoose from "mongoose";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { Navbar } from "@/components/Navbar";
import {
  OfficerMembershipManager,
  type PendingMembershipRequest,
} from "@/components/OfficerMembershipManager";
import { connectToDatabase } from "@/lib/database";
import Club from "@/lib/models/club";
import MembershipModel from "@/lib/models/membership";

export const instant = false;

type PendingRequestDocument = {
  _id: { toString(): string } | string;
  userId: { name?: string } | null;
  requestedAt: Date | string;
  reason?: string;
};

export default async function ClubMembersPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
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
              Sign in with the owning club officer account to manage members.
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
          </section>
        </div>
      </main>
    );
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();
  const club = (await Club.findOne({
    _id: id,
    ownerId: session.user.id,
  }).lean()) as { name: string } | null;

  if (!club) {
    notFound();
  }

  const requestDocs = (await MembershipModel.find({
    clubId: id,
    status: "pending",
  })
    .populate("userId", "name")
    .sort({ requestedAt: 1 })
    .lean()) as unknown as PendingRequestDocument[];
  const requests: PendingMembershipRequest[] = requestDocs
    .filter((request) => request.userId !== null)
    .map((request) => ({
      id: request._id.toString(),
      studentName: request.userId?.name?.trim() || "Student",
      reason: request.reason,
      requestedAt:
        request.requestedAt instanceof Date
          ? request.requestedAt.toISOString()
          : new Date(request.requestedAt).toISOString(),
    }));

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <Navbar />
        <div className="mt-8">
          <Link
            href="/dashboard"
            className="text-sm font-medium text-indigo-700 hover:text-indigo-900"
          >
            Back to Dashboard
          </Link>
          <p className="mt-5 text-sm font-semibold uppercase tracking-wide text-indigo-700">
            Club Officer
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950">
            {club.name} Members
          </h1>
        </div>
        <div className="mt-8">
          <OfficerMembershipManager clubId={id} requests={requests} />
        </div>
      </div>
    </main>
  );
}
