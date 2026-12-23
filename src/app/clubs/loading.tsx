export default function ClubsLoading() {
  return (
    <main role="status" aria-live="polite" className="min-h-screen bg-slate-50">
      <span className="sr-only">Loading clubs directory...</span>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        <div
          aria-hidden="true"
          className="flex items-center justify-between border-b border-slate-200 pb-5"
        >
          <div className="h-10 w-44 animate-pulse rounded-xl bg-slate-200" />
          <div className="hidden gap-3 sm:flex">
            <div className="h-9 w-28 animate-pulse rounded-lg bg-slate-200" />
            <div className="h-9 w-20 animate-pulse rounded-lg bg-slate-200" />
          </div>
        </div>

        <div aria-hidden="true" className="mt-8 space-y-3">
          <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
          <div className="h-9 w-64 animate-pulse rounded-lg bg-slate-200" />
          <div className="h-4 w-full max-w-lg animate-pulse rounded bg-slate-100" />
        </div>

        <div
          aria-hidden="true"
          className="mt-8 grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          {[1, 2, 3, 4].map((slot) => (
            <div
              key={slot}
              className="h-14 animate-pulse rounded-lg bg-slate-100"
            />
          ))}
        </div>

        <div
          aria-hidden="true"
          className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
        >
          {[1, 2, 3, 4, 5, 6].map((slot) => (
            <div
              key={slot}
              className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
