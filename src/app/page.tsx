export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-6 py-8 sm:px-10">
      <header className="flex items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white"
        >
          C
        </span>
        <span className="text-lg font-semibold tracking-tight text-slate-950">
          CampusConnect
        </span>
      </header>

      <section className="my-auto max-w-2xl py-24">
        <p className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-indigo-700">
          Campus life, connected
        </p>
        <h1 className="text-5xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-6xl">
          Find your people. Find your place.
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
          Discover student clubs, explore what they do, and request to join a
          community that feels like yours.
        </p>
        <p className="mt-10 inline-flex rounded-full border border-indigo-100 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-800">
          The clubs directory is getting ready for your campus.
        </p>
      </section>

      <footer className="border-t border-slate-200 py-5 text-sm text-slate-500">
        Built for campus communities.
      </footer>
    </main>
  );
}
