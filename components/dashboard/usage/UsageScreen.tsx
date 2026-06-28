"use client";

import { useState } from "react";
import { DailySpendChart } from "./DailySpendChart";
import type { UsageRange, UsageSummary } from "@/lib/actions/usage";

const LANG_COLOR: Record<string, string> = {
  python: "#22C55E",
  node: "#EAB308",
  bash: "#A3A3A3",
  go: "#60A5FA",
};

function fmtDuration(ms: number): string {
  if (ms < 1000) return `${ms} ms`;
  const s = ms / 1000;
  if (s < 60) return `${s.toFixed(1)}s`;
  const m = s / 60;
  if (m < 60) return `${m.toFixed(1)} min`;
  return `${(m / 60).toFixed(1)} h`;
}

function fmtUsd(value: number): string {
  if (value === 0) return "$0.00";
  if (Math.abs(value) < 0.01) return `$${value.toFixed(4)}`;
  return `$${value.toFixed(2)}`;
}

export function UsageScreen({ data }: { data: UsageSummary }) {
  const [range, setRange] = useState<UsageRange>("30D");
  const monthName = new Date().toLocaleDateString("en-US", { month: "long" });
  const chartPoints = data.series[range] ?? [];
  const rangeCost = chartPoints.reduce((sum, point) => sum + point.cost, 0);
  const rangeDurationMs = chartPoints.reduce((sum, point) => sum + point.durationMs, 0);

  return (
    <div className="px-10 py-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[30px] font-semibold text-white" style={{ letterSpacing: "-0.75px" }}>Usage</h1>
          <p className="mt-1 text-[14px] text-neutral-400">{monthName} 1 — {new Date().getDate()}, {new Date().getFullYear()} · resets monthly on the 1st.</p>
        </div>
        <button className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-3.5 py-2 text-[13px] font-medium text-white hover:bg-neutral-900 transition-colors shrink-0">
          <Download /> Export CSV
        </button>
      </div>

      {/* Stat cards (real) */}
      <div className="mt-7 grid grid-cols-3 gap-4">
        <StatCard
          label="Spend this month"
          value={fmtUsd(data.monthSpendUsd)}
          sub={<><span className={data.creditRemainingUsd > 0 ? "text-green-500" : "text-yellow-500"}>{fmtUsd(data.creditRemainingUsd)}</span><span className="text-neutral-500"> free credit left</span></>}
        />
        <StatCard
          label="Executions"
          value={data.execCount.toLocaleString()}
          sub={<><span className={data.successRate >= 95 ? "text-green-500" : "text-yellow-500"}>{data.successRate}%</span><span className="text-neutral-500"> success rate · uptime excluded</span></>}
        />
        <StatCard
          label="Billable time"
          value={fmtDuration(data.billableDurationMs)}
          sub={<span className="text-neutral-500">{fmtDuration(data.executionDurationMs)} runs · {fmtDuration(data.uptimeDurationMs)} uptime</span>}
        />
      </div>

      {/* Billable activity chart */}
      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h3 className="text-[14px] font-semibold text-white">Billable activity</h3>
            <span className="flex items-center gap-1.5 text-[12px] text-neutral-400"><span className="h-0.5 w-3.5 rounded-full bg-green-500" /> {fmtDuration(rangeDurationMs)} · {fmtUsd(rangeCost)}</span>
          </div>
          <RangeToggle active={range} onChange={setRange} />
        </div>
        <div className="mt-5">
          {data.hasData ? (
            <DailySpendChart points={chartPoints} range={range} />
          ) : (
            <div className="grid h-[260px] place-items-center text-center">
              <div>
                <p className="text-[14px] text-neutral-300">No usage yet this month</p>
                <p className="mt-1 text-[12px] text-neutral-500">Run a sandbox via the SDK or CLI and your spend will show up here.</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Breakdown by language (real) */}
      <div className="mt-8">
        <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-500">Breakdown by language</p>
        {data.byLanguage.length === 0 ? (
          <p className="text-[13px] text-neutral-500">No executions recorded this month.</p>
        ) : (
          <div className="space-y-3.5">
            {data.byLanguage.map((r) => (
              <div key={r.language} className="flex items-center gap-4">
                <span className="w-32 shrink-0 text-[14px] capitalize text-white">{r.language}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-800">
                  <div className="h-full rounded-full" style={{ width: `${r.pct}%`, background: LANG_COLOR[r.language] ?? "#A3A3A3" }} />
                </div>
                <span className="w-14 shrink-0 text-right text-[12px] tabular-nums text-neutral-500">{r.count}×</span>
                <span className="w-10 shrink-0 text-right text-[12px] tabular-nums text-neutral-500">{r.pct}%</span>
                <span className="w-20 shrink-0 text-right text-[14px] tabular-nums text-white">{fmtUsd(r.cost)}</span>
              </div>
            ))}
            <div className="flex items-center gap-4 border-t border-neutral-800 pt-4">
              <span className="w-32 shrink-0 text-[14px] text-white">Total</span>
              <div className="flex-1" />
              <span className="w-14 shrink-0" />
              <span className="w-10 shrink-0" />
              <span className="w-20 shrink-0 text-right text-[14px] font-semibold tabular-nums text-white">{fmtUsd(data.monthSpendUsd)}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, sub }: { label: string; value: string; sub: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-5">
      <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-500">{label}</span>
      <div className="mt-4 text-[36px] font-semibold leading-none text-white tabular-nums">{value}</div>
      <div className="mt-3 text-[12px]">{sub}</div>
    </div>
  );
}

function RangeToggle({
  active,
  onChange,
}: {
  active: UsageRange;
  onChange: (range: UsageRange) => void;
}) {
  const ranges: UsageRange[] = ["1H", "6H", "24H", "30D"];

  return (
    <div className="flex items-center gap-1 rounded-lg border border-neutral-800 p-0.5">
      {ranges.map((r) => (
        <button key={r} onClick={() => onChange(r)} className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${active === r ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300"}`}>{r}</button>
      ))}
    </div>
  );
}

function Download() { return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>; }
