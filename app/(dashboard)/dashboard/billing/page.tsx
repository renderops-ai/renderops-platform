// Billing — balance, usage costs, and top-up.
// Static/placeholder until backend is wired.
export default function BillingPage() {
  const balance = 20.0;
  const used = 0.0;
  const total = 20.0;
  const usedPct = Math.min((used / total) * 100, 100);

  const invoices: {
    id: string;
    period: string;
    runs: number;
    amount: string;
    status: "paid" | "pending";
  }[] = [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-primary">Billing</h1>
        <p className="mt-1 text-sm text-secondary">
          Your balance, usage costs, and payment history.
        </p>
      </div>

      {/* Balance + usage */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-800 bg-surface p-5 space-y-3">
          <p className="text-xs font-medium uppercase tracking-wide text-secondary">
            Balance
          </p>
          <p className="text-3xl font-semibold text-primary">
            ${balance.toFixed(2)}
          </p>
          <p className="text-xs text-tertiary">free credit remaining</p>
        </div>

        <div className="rounded-lg border border-zinc-800 bg-surface p-5 space-y-3">
          <p className="text-xs font-medium uppercase tracking-wide text-secondary">
            This Month
          </p>
          <p className="text-3xl font-semibold text-primary">
            ${used.toFixed(2)}
          </p>
          <p className="text-xs text-tertiary">0 executions</p>
        </div>

        <div className="rounded-lg border border-zinc-800 bg-surface p-5 space-y-3">
          <p className="text-xs font-medium uppercase tracking-wide text-secondary">
            Credit Used
          </p>
          <div className="flex items-end justify-between">
            <p className="text-3xl font-semibold text-primary">
              {usedPct.toFixed(0)}%
            </p>
            <p className="text-xs text-tertiary mb-1">
              ${used.toFixed(2)} / ${total.toFixed(2)}
            </p>
          </div>
          <div className="h-1.5 w-full rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-accent transition-all"
              style={{ width: `${usedPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Pricing reference */}
      <div className="rounded-lg border border-zinc-800 bg-surface p-6 space-y-4">
        <h2 className="text-sm font-semibold text-primary">Pricing</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { runtime: "Python", price: "$0.0003", unit: "/ execution" },
            { runtime: "Node.js", price: "$0.0003", unit: "/ execution" },
            { runtime: "Bash", price: "$0.0002", unit: "/ execution" },
            { runtime: "Go", price: "$0.0003", unit: "/ execution" },
          ].map((r) => (
            <div
              key={r.runtime}
              className="rounded-md border border-zinc-800 bg-elevated p-4 space-y-1"
            >
              <p className="font-mono text-xs text-secondary">{r.runtime}</p>
              <p className="text-lg font-semibold text-primary">{r.price}</p>
              <p className="text-xs text-tertiary">{r.unit}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-tertiary">
          Sessions billed per minute of active wall-clock time.
          Persistent session: +$0.0001 / min.
        </p>
      </div>

      {/* Invoice history */}
      <div className="rounded-lg border border-zinc-800 bg-surface p-6">
        <h2 className="text-sm font-semibold text-primary mb-4">
          Invoice History
        </h2>
        {invoices.length === 0 ? (
          <div className="flex h-20 items-center justify-center text-sm text-tertiary">
            No invoices yet.
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-800">
                {["Period", "Runs", "Amount", "Status"].map((col, i) => (
                  <th
                    key={col}
                    className={`pb-3 text-xs font-medium uppercase tracking-wide text-tertiary ${
                      i === 2 || i === 3 ? "text-right" : "text-left"
                    }`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {invoices.map((inv) => (
                <tr key={inv.id}>
                  <td className="py-3 text-xs text-secondary">{inv.period}</td>
                  <td className="py-3 font-mono text-xs text-secondary">
                    {inv.runs}
                  </td>
                  <td className="py-3 text-right font-mono text-xs text-secondary">
                    {inv.amount}
                  </td>
                  <td className="py-3 text-right">
                    <span
                      className={`font-mono text-xs ${
                        inv.status === "paid" ? "text-success" : "text-warning"
                      }`}
                    >
                      {inv.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
