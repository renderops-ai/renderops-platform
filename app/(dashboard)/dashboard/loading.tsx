const rows = Array.from({ length: 7 }, (_, index) => index);

export default function DashboardLoading() {
  return (
    <div className="px-10 py-8">
      <div className="flex items-start justify-between gap-6">
        <div>
          <div className="h-8 w-44 animate-pulse rounded-md bg-neutral-900" />
          <div className="mt-3 h-4 w-80 animate-pulse rounded-md bg-neutral-900" />
        </div>
        <div className="flex gap-3">
          <div className="h-9 w-20 animate-pulse rounded-lg bg-neutral-900" />
          <div className="h-9 w-32 animate-pulse rounded-lg bg-neutral-800" />
        </div>
      </div>

      <div className="mt-7 flex gap-7 border-b border-neutral-800">
        <div className="h-9 w-28 animate-pulse rounded-t-md bg-neutral-900" />
        <div className="h-9 w-20 animate-pulse rounded-t-md bg-neutral-900" />
      </div>

      <div className="mt-7 grid grid-cols-4 gap-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="h-32 animate-pulse rounded-xl border border-neutral-800 bg-neutral-950" />
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-neutral-800">
        <div className="h-12 border-b border-neutral-800 bg-neutral-950" />
        <div className="divide-y divide-neutral-900">
          {rows.map((row) => (
            <div key={row} className="grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-5 px-5 py-4">
              <div className="space-y-2">
                <div className="h-4 w-40 animate-pulse rounded bg-neutral-900" />
                <div className="h-3 w-24 animate-pulse rounded bg-neutral-900" />
              </div>
              <div className="h-4 w-20 animate-pulse rounded bg-neutral-900" />
              <div className="h-4 w-28 animate-pulse rounded bg-neutral-900" />
              <div className="h-4 w-20 animate-pulse rounded bg-neutral-900" />
              <div className="ml-auto h-4 w-16 animate-pulse rounded bg-neutral-900" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
