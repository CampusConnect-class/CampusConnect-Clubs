export default function Loading() {
  return (
    <main
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6 sm:px-6 sm:py-8 lg:px-10"
    >
      <span className="sr-only">Loading page...</span>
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

      <div aria-hidden="true" className="mt-10 space-y-4">
        <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
        <div className="h-10 w-3/4 max-w-lg animate-pulse rounded-lg bg-slate-200" />
        <div className="h-5 w-2/3 max-w-md animate-pulse rounded bg-slate-100" />
      </div>

      <div
        aria-hidden="true"
        className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
      >
        {[1, 2, 3].map((slot) => (
          <div
            key={slot}
            className="h-52 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
          />
        ))}
      </div>
    </main>
  );
}
