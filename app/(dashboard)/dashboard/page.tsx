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
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Balance"
          value="$20.00"
          context="free credit remaining"
        />
        <StatCard
          label="This Month"
          value="0 runs"
          context="$0.00 used"
        />
        <StatCard
          label="Active Sessions"
          value="0"
          context="no sessions running"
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

      {/* Usage placeholder */}
      <div className="rounded-lg border border-zinc-800 bg-surface p-6">
        <h2 className="text-sm font-semibold text-primary mb-4">
          Usage — Last 7 Days
        </h2>
        <div className="flex h-32 items-center justify-center text-sm text-tertiary">
          No usage data yet. Run your first execution to see stats here.
        </div>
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
