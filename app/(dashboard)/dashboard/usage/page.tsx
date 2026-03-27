// Usage — execution history and latency metrics.
// Static/placeholder until backend is wired.
export default function UsagePage() {
  const executions: {
    id: string;
    time: string;
    runtime: string;
    duration: string;
    status: "success" | "error";
    cost: string;
  }[] = [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-primary">Usage</h1>
        <p className="mt-1 text-sm text-secondary">
          Execution metrics and history for your sandboxes.
        </p>
      </div>

      {/* Latency metrics */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-tertiary mb-4">
          Latency
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <MetricCard label="P50" value="—" sub="median" />
          <MetricCard label="P95" value="—" sub="95th percentile" />
          <MetricCard label="P99" value="—" sub="99th percentile" />
          <MetricCard label="Success Rate" value="—" sub="last 1,000 runs" />
        </div>
      </div>

      {/* Pool status */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-widest text-tertiary mb-4">
          VM Pool
        </h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <MetricCard label="Pool Depth" value="—" sub="pre-warmed VMs ready" />
          <MetricCard label="Active VMs" value="0 / 5" sub="concurrent limit" />
          <MetricCard label="Avg Boot Time" value="—" sub="snapshot restore" />
        </div>
      </div>

      {/* Execution history */}
      <div className="rounded-lg border border-zinc-800 bg-surface p-6">
        <h2 className="text-sm font-semibold text-primary mb-4">
          Execution History
        </h2>

        {executions.length === 0 ? (
          <div className="flex h-24 items-center justify-center text-sm text-tertiary">
            No executions yet. Run your first sandbox to see history here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-zinc-800">
                  {["Time", "Runtime", "Duration", "Status", "Cost"].map(
                    (col, i) => (
                      <th
                        key={col}
                        className={`pb-3 text-xs font-medium uppercase tracking-wide text-tertiary ${
                          i === 4 ? "text-right" : "text-left"
                        }`}
                      >
                        {col}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {executions.map((ex) => (
                  <tr key={ex.id}>
                    <td className="py-3 font-mono text-xs text-secondary">
                      {ex.time}
                    </td>
                    <td className="py-3 font-mono text-xs text-secondary">
                      {ex.runtime}
                    </td>
                    <td className="py-3 font-mono text-xs text-secondary">
                      {ex.duration}
                    </td>
                    <td className="py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono text-xs ${
                          ex.status === "success"
                            ? "text-success"
                            : "text-error"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            ex.status === "success"
                              ? "bg-success"
                              : "bg-error"
                          }`}
                        />
                        {ex.status}
                      </span>
                    </td>
                    <td className="py-3 text-right font-mono text-xs text-secondary">
                      {ex.cost}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-surface p-4 space-y-1">
      <p className="text-xs font-medium uppercase tracking-wide text-secondary">
        {label}
      </p>
      <p className="text-2xl font-semibold text-primary">{value}</p>
      <p className="text-xs text-tertiary">{sub}</p>
    </div>
  );
}
