export default function DashboardLoading() {
  return (
    <main role="status" aria-live="polite" className="min-h-screen bg-slate-50">
      <span className="sr-only">Loading club dashboard...</span>
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="flex items-center justify-between border-b border-slate-200 pb-5"
        >
          <div className="h-10 w-44 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-9 w-24 animate-pulse rounded-lg bg-slate-200" />
        </div>

        <div
          aria-hidden="true"
          className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <div className="space-y-2.5">
            <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
            <div className="h-9 w-56 animate-pulse rounded-lg bg-slate-200" />
            <div className="h-4 w-72 animate-pulse rounded bg-slate-100" />
          </div>
          <div className="h-10 w-36 animate-pulse rounded-lg bg-slate-200" />
        </div>

        <div aria-hidden="true" className="mt-6 space-y-4">
          {[1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
