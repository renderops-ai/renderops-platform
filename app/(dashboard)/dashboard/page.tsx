import { createClient } from "@/lib/supabase/server";

// Server Component — fetches user data server-side before rendering.
// No loading states needed — the page renders with data already available.
export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <div className="space-y-8">
      {/* Page header */}
      <div>
        <h1 className="text-xl font-semibold text-primary">Dashboard</h1>
        <p className="mt-1 text-sm text-secondary">
          Welcome back{user?.email ? `, ${user.email}` : ""}.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Balance"
          value="$20.00"
          context="free credit remaining"
        />
        <StatCard
          label="Active Sessions"
          value="0 / 5"
          context="concurrent limit"
        />
        <StatCard
          label="This Month"
          value="0 runs"
          context="$0.00 used"
        />
        <StatCard
          label="Avg Latency"
          value="—"
          context="no executions yet"
        />
      </div>

      {/* Quick start */}
      <div className="rounded-lg border border-zinc-800 bg-surface p-6 space-y-4">
        <h2 className="text-sm font-semibold text-primary">Quick Start</h2>
        <p className="text-sm text-secondary">
          Generate an API key, then run your first sandbox execution.
        </p>
        <pre className="rounded-md border border-zinc-800 bg-base p-4 text-xs font-mono text-secondary overflow-x-auto">
          <code>{`curl -X POST http://localhost:8080/execute \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"code": "print(\\"hello world\\")", "language": "python"}'`}</code>
        </pre>
        <p className="text-xs text-tertiary">
          Get your API key from the{" "}
          <a href="/dashboard/keys" className="text-accent hover:underline">
            API Keys
          </a>{" "}
          page.
        </p>
      </div>

      {/* Recent Executions */}
      <div className="rounded-lg border border-zinc-800 bg-surface p-6">
        <h2 className="text-sm font-semibold text-primary mb-4">
          Recent Executions
        </h2>
        <RecentExecutionsTable />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  context,
}: {
  label: string;
  value: string;
  context: string;
}) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-surface p-4 space-y-1">
      <p className="text-xs font-medium uppercase tracking-wide text-secondary">
        {label}
      </p>
      <p className="text-2xl font-semibold text-primary">{value}</p>
      <p className="text-xs text-tertiary">{context}</p>
    </div>
  );
}

function RecentExecutionsTable() {
  // Placeholder — no executions yet.
  // When backend is wired, replace with real data fetched server-side.
  const executions: {
    id: string;
    time: string;
    language: string;
    duration: string;
    status: "success" | "error";
    cost: string;
  }[] = [];

  if (executions.length === 0) {
    return (
      <div className="flex h-24 items-center justify-center text-sm text-tertiary">
        No executions yet. Run your first sandbox to see it here.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-zinc-800">
            <th className="pb-3 text-left text-xs font-medium uppercase tracking-wide text-tertiary">
              Time
            </th>
            <th className="pb-3 text-left text-xs font-medium uppercase tracking-wide text-tertiary">
              Language
            </th>
            <th className="pb-3 text-left text-xs font-medium uppercase tracking-wide text-tertiary">
              Duration
            </th>
            <th className="pb-3 text-left text-xs font-medium uppercase tracking-wide text-tertiary">
              Status
            </th>
            <th className="pb-3 text-right text-xs font-medium uppercase tracking-wide text-tertiary">
              Cost
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/60">
          {executions.map((ex) => (
            <tr key={ex.id}>
              <td className="py-3 font-mono text-xs text-secondary">
                {ex.time}
              </td>
              <td className="py-3 font-mono text-xs text-secondary">
                {ex.language}
              </td>
              <td className="py-3 font-mono text-xs text-secondary">
                {ex.duration}
              </td>
              <td className="py-3">
                <span
                  className={`inline-flex items-center gap-1.5 font-mono text-xs ${
                    ex.status === "success" ? "text-success" : "text-error"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      ex.status === "success" ? "bg-success" : "bg-error"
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
  );
}
