import { ClubDiscovery } from "@/components/ClubDiscovery";
import { Navbar } from "@/components/Navbar";

export function ClubsPage() {
  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        <Navbar />
        <div className="mt-8">
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-700">
            Find your community
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Explore all clubs
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            Search and filter published campus clubs, then open a profile to
            learn more or request to join.
          </p>
        </div>
        <ClubDiscovery />
      </div>
    </main>
  );
}
export default ClubsPage;
