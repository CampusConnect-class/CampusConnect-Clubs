import { Link } from "react-router-dom";
import { ClubDiscovery } from "@/components/ClubDiscovery";
import { HomeActions } from "@/components/HomeActions";
import { Navbar } from "@/components/Navbar";

export function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
      <Navbar />

      <section className="w-full max-w-3xl py-10 sm:py-14 lg:py-20">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-indigo-700">
          Campus life, connected
        </p>
        <h1 className="text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
          Find your people. Find your place.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
          Discover student clubs, explore what they do, and request to join a
          community that feels like yours.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <a
            href="#clubs"
            className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            Browse clubs
          </a>
          <HomeActions />
        </div>
      </section>

      <ClubDiscovery isPreview pageSize={6} />

      <footer className="mt-auto border-t border-slate-200 py-5 text-sm text-slate-500">
        Built for campus communities.{" "}
        <Link to="/clubs" className="font-medium text-indigo-700 hover:underline">
          Explore all clubs
        </Link>
      </footer>
    </main>
  );
}
export default HomePage;
