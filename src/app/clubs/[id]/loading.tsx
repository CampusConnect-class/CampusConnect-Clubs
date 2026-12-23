export default function ClubProfileLoading() {
  return (
    <main role="status" aria-live="polite" className="min-h-screen bg-slate-50">
      <span className="sr-only">Loading club profile...</span>
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 lg:px-8">
        <div
          aria-hidden="true"
          className="flex items-center justify-between border-b border-slate-200 pb-5"
        >
          <div className="h-10 w-44 animate-pulse rounded-xl bg-slate-200" />
          <div className="h-9 w-24 animate-pulse rounded-lg bg-slate-200" />
        </div>

        <div
          aria-hidden="true"
          className="mt-8 h-4 w-40 animate-pulse rounded bg-slate-200"
        />

        <div
          aria-hidden="true"
          className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="space-y-4 bg-indigo-100 px-6 py-10 sm:px-10">
            <div className="h-6 w-28 animate-pulse rounded-full bg-indigo-200" />
            <div className="h-10 w-2/3 animate-pulse rounded-lg bg-indigo-200" />
            <div className="h-4 w-40 animate-pulse rounded bg-indigo-200" />
          </div>
          <div className="space-y-6 p-6 sm:p-10">
            <div className="space-y-2.5">
              <div className="h-6 w-40 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
              <div className="h-4 w-11/12 animate-pulse rounded bg-slate-100" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />
            </div>
            <div className="border-t border-slate-100 pt-6">
              <div className="h-6 w-48 animate-pulse rounded bg-slate-200" />
              <div className="mt-3 h-10 w-44 animate-pulse rounded-lg bg-slate-200" />
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
