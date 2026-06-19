"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

// ── Placeholder chart data (flat at zero until backend wired) ──────────────────

function generateFlatData(points = 20) {
  const now = Date.now();
  return Array.from({ length: points }, (_, i) => ({
    time: new Date(now - (points - 1 - i) * 15000).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }),
    value: 0,
  }));
}

const sandboxData = generateFlatData();
const rateData = generateFlatData();

// ── Stat cards ─────────────────────────────────────────────────────────────────

type StatCardProps = {
  label: string;
  value: string;
  context: string;
  accent?: "cyan" | "green" | "none";
  live?: boolean;
};

function StatCard({ label, value, context, accent = "none", live = false }: StatCardProps) {
  const borderColor =
    accent === "cyan" ? "border-l-2 border-l-accent" :
    accent === "green" ? "border-l-2 border-l-success" : "";

  return (
    <div className={`rounded-lg border border-zinc-800 bg-surface p-4 space-y-1.5 ${borderColor}`}>
      <p className="text-xs font-medium uppercase tracking-wide text-secondary">{label}</p>
      <div className="flex items-center gap-2">
        <p className="text-2xl font-semibold text-primary">{value}</p>
        {live && (
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
          </span>
        )}
      </div>
      <p className="text-xs text-tertiary">{context}</p>
    </div>
  );
}

// ── Monitor chart ──────────────────────────────────────────────────────────────

function MonitorChart({
  title,
  data,
  average,
  unit = "",
}: {
  title: string;
  data: { time: string; value: number }[];
  average: string;
  unit?: string;
}) {
  return (
    <div className="rounded-lg border border-zinc-800 bg-surface p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-secondary">
            {title}
          </p>
          <span className="flex items-center gap-1.5 rounded-full border border-zinc-700 bg-elevated px-2 py-0.5 text-[10px] font-mono text-secondary">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            LIVE
          </span>
        </div>
      </div>

      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-semibold text-primary">{average}</span>
        <span className="text-xs text-tertiary uppercase tracking-wide">average{unit && ` ${unit}`}</span>
      </div>

      <ResponsiveContainer width="100%" height={120}>
        <LineChart data={data} margin={{ top: 4, right: 4, left: -32, bottom: 0 }}>
          <XAxis
            dataKey="time"
            tick={{ fontSize: 10, fill: "#52525b" }}
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 10, fill: "#52525b" }}
            tickLine={false}
            axisLine={false}
            domain={[0, 1]}
            ticks={[0, 0.5, 1]}
          />
          <Tooltip
            contentStyle={{
              background: "#18181b",
              border: "1px solid #27272a",
              borderRadius: "6px",
              fontSize: "11px",
              color: "#a1a1aa",
            }}
            itemStyle={{ color: "#22d3ee" }}
            labelStyle={{ color: "#71717a", marginBottom: 2 }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#22d3ee"
            strokeWidth={1.5}
            dot={false}
            activeDot={{ r: 3, fill: "#22d3ee", strokeWidth: 0 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Empty executions ───────────────────────────────────────────────────────────

function EmptyExecutions() {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-center">
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-elevated">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-zinc-600" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0 0 21 18V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v12a2.25 2.25 0 0 0 2.25 2.25Z" />
        </svg>
      </div>
      <div className="space-y-1">
        <p className="text-sm font-medium text-secondary">No executions yet</p>
        <p className="text-xs text-tertiary">Run your first sandbox to see activity here.</p>
      </div>
      <a href="/dashboard/keys" className="text-xs text-accent hover:underline">
        Get an API key →
      </a>
    </div>
  );
}

// ── Quickstart card ────────────────────────────────────────────────────────────

const EXAMPLES = [
  {
    id: "basic",
    label: "Run code",
    code: `from renderops import Sandbox

sb = Sandbox(api_key="ro_live_...")

result = sb.run("print('hello world')", language="python")

print(result.stdout)        # hello world
print(result.ok)            # True
print(result.duration_ms)   # 1057.15
print(result.exit_code)     # 0`,
  },
  {
    id: "sessions",
    label: "Sessions",
    code: `from renderops import Sandbox

sb = Sandbox(api_key="ro_live_...")

# State persists across calls inside a session
with sb.session() as sess:
    sess.run("x = 100")
    sess.run("x *= 3")
    result = sess.run("print(x)")
    print(result.stdout)  # 300`,
  },
  {
    id: "async",
    label: "Async / parallel",
    code: `import asyncio
from renderops import AsyncSandbox

async def main():
    sb = AsyncSandbox(api_key="ro_live_...")

    # All three run simultaneously — total time ~1x, not 3x
    r1, r2, r3 = await asyncio.gather(
        sb.run("print('sandbox 1')"),
        sb.run("print('sandbox 2')"),
        sb.run("print('sandbox 3')"),
    )

    print(r1.stdout)  # sandbox 1
    print(r2.stdout)  # sandbox 2
    print(r3.stdout)  # sandbox 3

asyncio.run(main())`,
  },
  {
    id: "errors",
    label: "Error handling",
    code: `from renderops import (
    Sandbox,
    AuthError,
    RateLimitError,
    ServerError,
    SandboxError,
)

sb = Sandbox(api_key="ro_live_...")

try:
    result = sb.run("print('hello')")
except AuthError:
    print("Invalid or expired API key")
except RateLimitError:
    print("Rate limit exceeded — slow down requests")
except ServerError as e:
    print(f"Server error: {e}")
except SandboxError as e:
    print(f"Unexpected error: {e}")`,
  },
] as const;

function QuickstartCard() {
  const [activeId, setActiveId] = useState<string>(EXAMPLES[0].id);
  const [copied, setCopied] = useState(false);

  const active = EXAMPLES.find((e) => e.id === activeId)!;

  function copy() {
    navigator.clipboard.writeText(active.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="rounded-lg border border-zinc-800 bg-surface overflow-hidden">
      {/* Header row */}
      <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold text-primary">Quickstart</h2>
          <p className="text-xs text-tertiary">
            Install:{" "}
            <code className="font-mono text-accent">pip install renderops</code>
          </p>
        </div>
        <a
          href="/dashboard/keys"
          className="text-xs text-accent hover:underline"
        >
          Get API key →
        </a>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 border-b border-zinc-800 px-6 pt-3 pb-0">
        {EXAMPLES.map((ex) => (
          <button
            key={ex.id}
            onClick={() => setActiveId(ex.id)}
            className={`px-3 py-2 text-xs font-medium transition-colors border-b-2 -mb-px ${
              activeId === ex.id
                ? "border-accent text-accent"
                : "border-transparent text-tertiary hover:text-secondary"
            }`}
          >
            {ex.label}
          </button>
        ))}
      </div>

      {/* Code block */}
      <div className="relative group">
        <pre className="overflow-x-auto px-6 py-5 text-xs leading-relaxed text-zinc-300 font-mono bg-elevated/40">
          <code>{active.code}</code>
        </pre>

        {/* Copy button */}
        <button
          onClick={copy}
          className="absolute top-3 right-4 flex items-center gap-1.5 rounded-md border border-zinc-700 bg-elevated px-2.5 py-1.5 text-[10px] font-medium text-secondary opacity-0 group-hover:opacity-100 transition-opacity hover:text-primary"
        >
          {copied ? (
            <>
              <svg viewBox="0 0 24 24" className="h-3 w-3 text-success" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
              Copied
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
              </svg>
              Copy
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// ── Card animation variants ────────────────────────────────────────────────────

const cardVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, delay: i * 0.07 },
  }),
};

// ── Main ───────────────────────────────────────────────────────────────────────

export function DashboardClient({ email }: { email: string }) {
  const cards: StatCardProps[] = [
    { label: "Balance",         value: "$20.00", context: "free credit remaining", accent: "green" },
    { label: "Active Sessions", value: "0 / 5",  context: "concurrent limit",      accent: "cyan", live: true },
    { label: "This Month",      value: "0 runs", context: "$0.00 used" },
    { label: "Avg Latency",     value: "—",      context: "no executions yet" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-primary">Dashboard</h1>
        <p className="mt-1 text-sm text-secondary">
          Welcome back{email ? `, ${email}` : ""}.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card, i) => (
          <motion.div key={card.label} custom={i} initial="hidden" animate="visible" variants={cardVariants}>
            <StatCard {...card} />
          </motion.div>
        ))}
      </div>

      {/* Line charts */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.3 }}
        className="grid grid-cols-1 gap-4 lg:grid-cols-2"
      >
        <MonitorChart
          title="Concurrent Sandboxes"
          data={sandboxData}
          average="0"
        />
        <MonitorChart
          title="Start Rate Per Second"
          data={rateData}
          average="0.000"
        />
      </motion.div>

      {/* Recent Executions */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.4 }}
        className="rounded-lg border border-zinc-800 bg-surface p-6"
      >
        <h2 className="text-sm font-semibold text-primary mb-4">Recent Executions</h2>
        <EmptyExecutions />
      </motion.div>

      {/* Quickstart */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.5 }}
      >
        <QuickstartCard />
      </motion.div>
    </div>
  );
}
