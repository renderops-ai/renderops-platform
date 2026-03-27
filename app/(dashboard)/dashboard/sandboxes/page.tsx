// Sandboxes — live list of running microVM instances.
// Static/placeholder until backend polling is wired.
export default function SandboxesPage() {
  const sandboxes: {
    id: string;
    runtime: string;
    cpu: string;
    memory: string;
    startedAt: string;
    status: "running" | "idle";
  }[] = [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-primary">Sandboxes</h1>
          <p className="mt-1 text-sm text-secondary">
            Live microVM instances running right now.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5 rounded-full border border-zinc-700 bg-elevated px-3 py-1 text-xs font-mono text-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            LIVE
          </span>
          <span className="font-mono text-sm text-tertiary">
            {sandboxes.length} concurrent
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-lg border border-zinc-800 bg-surface overflow-hidden">
        {/* Table header */}
        <div className="grid grid-cols-[2fr_1fr_1fr_1fr_2fr_1fr] gap-4 border-b border-zinc-800 px-6 py-3">
          {["ID", "Runtime", "CPU", "Memory", "Started At", "Status"].map(
            (col) => (
              <span
                key={col}
                className="text-xs font-semibold uppercase tracking-wide text-tertiary"
              >
                {col}
              </span>
            )
          )}
        </div>

        {sandboxes.length === 0 ? (
          /* Empty state */
          <div
            className="relative flex flex-col items-center justify-center py-32 overflow-hidden"
            style={{
              backgroundImage:
                "radial-gradient(circle, #3f3f46 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          >
            <div className="relative z-10 rounded-lg border border-zinc-700 bg-surface px-12 py-8 text-center space-y-4 shadow-xl">
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">
                No sandboxes yet
              </p>
              <p className="text-sm text-secondary">
                Running microVMs will appear here in real time.
              </p>
              <a
                href="/dashboard"
                className="inline-block mt-2 rounded-md border border-zinc-700 px-5 py-2 text-xs font-mono font-medium uppercase tracking-wide text-secondary transition-colors hover:bg-elevated hover:text-primary"
              >
                Run a sandbox →
              </a>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/60">
            {sandboxes.map((sb) => (
              <div
                key={sb.id}
                className="grid grid-cols-[2fr_1fr_1fr_1fr_2fr_1fr] gap-4 px-6 py-4 items-center hover:bg-elevated/40 transition-colors"
              >
                <span className="font-mono text-xs text-accent truncate">
                  {sb.id}
                </span>
                <span className="font-mono text-xs text-secondary">
                  {sb.runtime}
                </span>
                <span className="font-mono text-xs text-secondary">
                  {sb.cpu}
                </span>
                <span className="font-mono text-xs text-secondary">
                  {sb.memory}
                </span>
                <span className="font-mono text-xs text-secondary">
                  {sb.startedAt}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-xs ${
                    sb.status === "running" ? "text-success" : "text-tertiary"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      sb.status === "running" ? "bg-success" : "bg-zinc-600"
                    }`}
                  />
                  {sb.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
