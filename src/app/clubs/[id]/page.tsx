
import mongoose from "mongoose";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/database";
import {
  serializePublicClub,
  type ClubDocumentLike,
} from "@/lib/clubs";
import Club from "@/lib/models/club";
import MembershipModel from "@/lib/models/membership";
import { MembershipActionControl } from "@/components/MembershipActionControl";
import { Navbar } from "@/components/Navbar";
import type { MembershipStatus } from "@/types/membership";

export const instant = false;

export default async function ClubProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();

  const { id } = await params;

  // Validate the club ID before querying the database.
  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  // Connect to MongoDB.
  await connectToDatabase();

  // Only published clubs can be viewed publicly.
  const doc = (await Club.findOne({
    _id: id,
    status: "published",
  }).lean()) as unknown as ClubDocumentLike | null;

  // Display the 404 page if the club does not exist.
  if (!doc) {
    notFound();
  }

  // Convert the database record into the public club format.
  const club = serializePublicClub(doc);
  const session = await auth();
  const isStudent =
    Boolean(session?.user?.id) && session?.user?.role === "student";
  const isOfficer =
    Boolean(session?.user?.id) && session?.user?.role === "club_officer";
  const docOwnerId =
    typeof doc.ownerId === "string"
      ? doc.ownerId
      : doc.ownerId && typeof doc.ownerId === "object" && "toString" in doc.ownerId
        ? String(doc.ownerId)
        : "";
  const isOwner = isOfficer && docOwnerId === session?.user?.id;

  let initialMembershipStatus: MembershipStatus | null = null;
  if (isStudent && session?.user?.id) {
    const membership = (await MembershipModel.findOne({
      userId: session.user.id,
      clubId: id,
    }).lean()) as { status?: MembershipStatus } | null;
    initialMembershipStatus = membership?.status ?? null;
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
        <Navbar />

        <div className="mt-8">
          <Link
            href="/clubs"
            className="inline-flex items-center text-sm font-medium text-indigo-600 hover:text-indigo-800"
          >
            ← Back to club directory
          </Link>
        </div>

        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="bg-indigo-700 px-6 py-10 sm:px-10">
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-sm font-semibold text-white">
              {club.category}
            </span>

            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {club.name}
            </h1>

            {club.department ? (
              <p className="mt-3 text-sm font-medium text-indigo-100">
                {club.department}
              </p>
            ) : null}

            {club.campus ? (
              <p className="mt-1 text-sm text-indigo-100">
                {club.campus} Campus
              </p>
            ) : null}
          </div>

          <div className="space-y-8 p-6 sm:p-10">
            <section>
              <h2 className="text-xl font-semibold text-slate-950">
                About This Club
              </h2>

              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                {club.description}
              </p>
            </section>

            {club.membershipInfo ? (
              <section className="border-t border-slate-100 pt-6">
                <h2 className="text-xl font-semibold text-slate-950">
                  Membership Information
                </h2>

                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                  {club.membershipInfo}
                </p>
              </section>
            ) : null}

            {club.contactDetails ? (
              <section className="border-t border-slate-100 pt-6">
                <h2 className="text-xl font-semibold text-slate-950">
                  Contact Information
                </h2>

                <p className="mt-3 whitespace-pre-line break-words text-sm leading-7 text-slate-600">
                  {club.contactDetails}
                </p>
              </section>
            ) : null}

            <section className="border-t border-slate-100 pt-6">
              <h2 className="text-xl font-semibold text-slate-950">
                Join This Club
              </h2>

              <div className="mt-4">
                {isOfficer ? (
                  <div className="space-y-3 text-sm text-slate-600">
                    <p>
                      Membership requests are available for student accounts.
                    </p>
                    {isOwner ? (
                      <div className="flex flex-wrap gap-3">
                        <Link
                          href={`/clubs/${club.id}/edit`}
                          className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-800 hover:bg-slate-50"
                        >
                          Edit Profile
                        </Link>
                        <Link
                          href={`/clubs/${club.id}/members`}
                          className="rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700"
                        >
                          Manage Members
                        </Link>
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <MembershipActionControl
                    clubId={club.id}
                    clubName={club.name}
                    initialStatus={initialMembershipStatus}
                    isAuthenticated={isStudent}
                  />
                )}
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}
