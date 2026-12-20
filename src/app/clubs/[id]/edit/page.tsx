import mongoose from "mongoose";
import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { connectToDatabase } from "@/lib/database";
import { serializePublicClub, type ClubDocumentLike } from "@/lib/clubs";
import Club from "@/lib/models/club";
import { EditClubForm } from "@/components/EditClubForm";
import { Navbar } from "@/components/Navbar";

export const instant = false;

export default async function EditClubPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const session = await auth();

  if (!session?.user?.id) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Navbar />
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-8">
          <h1 className="text-2xl font-bold text-slate-950">Sign in required</h1>
          <Link href="/login" className="mt-5 inline-block rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white">
            Sign In
          </Link>
        </section>
      </main>
    );
  }

  if (session.user.role !== "club_officer") {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Navbar />
        <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-8">
          <h1 className="text-2xl font-bold text-slate-950">Club officer access required</h1>
        </section>
      </main>
    );
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound();
  }

  await connectToDatabase();
  const doc = (await Club.findOne({
    _id: id,
    ownerId: session.user.id,
  }).lean()) as unknown as ClubDocumentLike | null;

  if (!doc) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
        <Navbar />
        <h1 className="mt-8 text-3xl font-bold tracking-tight text-slate-950">
          Edit Club Profile
        </h1>
        <div className="mt-6">
          <EditClubForm club={serializePublicClub(doc)} />
        </div>
      </div>
    </main>
  );
}
