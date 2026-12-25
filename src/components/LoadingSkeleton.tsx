export function LoadingSkeleton({ label = "Loading page..." }: { label?: string }) {
  return (
    <main className="min-h-screen bg-slate-50">
      <div
        role="status"
        aria-live="polite"
        className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10"
      >
        <span className="sr-only">{label}</span>
        <div
          aria-hidden="true"
          className="h-14 animate-pulse rounded-xl border border-slate-200 bg-slate-100"
        />
        <div
          aria-hidden="true"
          className="mt-8 h-10 w-64 animate-pulse rounded-lg bg-slate-200"
        />
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              aria-hidden="true"
              className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-slate-100"
            />
          ))}
        </div>
      </div>
    </main>
  );
}
