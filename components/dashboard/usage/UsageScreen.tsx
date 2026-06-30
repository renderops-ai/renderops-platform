"use client";

import { useState } from "react";
import { UsageTrendChart } from "./UsageTrendChart";
import { MonthlyCostChart } from "./MonthlyCostChart";
import {
  RESOURCE_META,
  RESOURCE_STATS,
  BREAKDOWN,
  TOP_SANDBOXES,
  MONTHLY_SERIES,
  type ResourceKey,
  type UsageRange,
} from "./usageData";

const COLOR: Record<ResourceKey, string> = Object.fromEntries(
  RESOURCE_META.map((r) => [r.key, r.color])
) as Record<ResourceKey, string>;

export function UsageScreen() {
  const [range, setRange] = useState<UsageRange>("30D");
  const [metric, setMetric] = useState<"usage" | "cost">("usage");
  const [visible, setVisible] = useState<Record<ResourceKey, boolean>>({
    cpu: true,
    memory: true,
    gpu: true,
    storage: true,
    network: true,
  });
  const allOn = RESOURCE_META.every((r) => visible[r.key]);

  function toggle(key: ResourceKey) {
    setVisible((v) => ({ ...v, [key]: !v[key] }));
  }
  function setAll() {
    const next = !allOn;
    setVisible({ cpu: next, memory: next, gpu: next, storage: next, network: next });
  }

  return (
    <div className="px-10 py-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[30px] font-semibold text-white" style={{ letterSpacing: "-0.75px" }}>
            Usage
          </h1>
          <p className="mt-1 text-[14px] text-neutral-400">
            June 1 — 11, 2026 · resets monthly on the 1st.
          </p>
        </div>
        <button className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-neutral-700 px-3.5 py-2 text-[13px] font-medium text-white hover:bg-neutral-900 transition-colors">
          <IconExport /> Export CSV
        </button>
      </div>

      {/* Resource Usage */}
      <div className="mt-7 rounded-xl border border-neutral-800 bg-neutral-950 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-[16px] font-semibold text-white">Resource Usage</h3>
          <button className="inline-flex items-center gap-2 rounded-lg border border-neutral-800 px-3 py-1.5 text-[12.5px] text-neutral-300 hover:bg-neutral-900 transition-colors">
            <IconCalendar /> Last 30 days
          </button>
        </div>
        <div className="mt-6 grid grid-cols-5 gap-6">
          {RESOURCE_STATS.map((s) => (
            <div key={s.label}>
              <p className="text-[12.5px] text-neutral-500">{s.label}</p>
              <p className="mt-1.5 text-[26px] font-semibold leading-none text-white tabular-nums">
                {s.value}
                {s.unit && <span className="ml-1 text-[13px] font-normal text-neutral-500">{s.unit}</span>}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Resource Breakdown */}
      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-[16px] font-semibold text-white">Resource Breakdown</h3>
            <p className="mt-1 text-[13px] text-neutral-500">
              See where your infrastructure usage is coming from.
            </p>
          </div>
          <button className="shrink-0 rounded-lg border border-neutral-800 px-3 py-1.5 text-[12.5px] font-medium text-neutral-300 hover:bg-neutral-900 transition-colors">
            View detailed breakdown
          </button>
        </div>
        <div className="mt-5 flex h-2.5 overflow-hidden rounded-full">
          {BREAKDOWN.map((b) => (
            <div key={b.key} style={{ width: `${b.pct}%`, background: COLOR[b.key] }} />
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
          {BREAKDOWN.map((b) => {
            const meta = RESOURCE_META.find((r) => r.key === b.key)!;
            return (
              <span key={b.key} className="flex items-center gap-2 text-[12.5px] text-neutral-400">
                <span className="h-2 w-2 rounded-full" style={{ background: meta.color }} />
                {meta.label} {b.pct}%
              </span>
            );
          })}
        </div>
      </div>

      {/* Usage Trend */}
      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950 p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-[16px] font-semibold text-white">Usage Trend</h3>
            <p className="mt-1 text-[13px] text-neutral-500">Track your resource usage over time.</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-lg border border-neutral-800 p-0.5">
              {(["24H", "7D", "30D"] as UsageRange[]).map((r) => (
                <button
                  key={r}
                  onClick={() => setRange(r)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    range === r ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-neutral-800 p-0.5">
              {(["usage", "cost"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setMetric(m)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition-colors ${
                    metric === m ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Legend toggles */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            onClick={setAll}
            className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
              allOn ? "bg-neutral-800 text-white" : "bg-neutral-900 text-neutral-500 hover:text-neutral-300"
            }`}
          >
            All
          </button>
          {RESOURCE_META.map((r) => (
            <button
              key={r.key}
              onClick={() => toggle(r.key)}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                visible[r.key] ? "bg-neutral-900 text-neutral-200" : "text-neutral-600 hover:text-neutral-400"
              }`}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: visible[r.key] ? r.color : "#3f3f46" }}
              />
              {r.label}
            </button>
          ))}
        </div>

        <div className="mt-5">
          <UsageTrendChart range={range} metric={metric} visible={visible} />
        </div>
      </div>

      {/* Top Sandboxes */}
      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950 p-6">
        <h3 className="text-[16px] font-semibold text-white">Top Sandboxes</h3>
        <p className="mt-1 text-[13px] text-neutral-500">
          Identify which workloads are consuming the most resources.
        </p>
        <div className="mt-5">
          <div className="grid grid-cols-[1.6fr_1fr_1fr_1fr_0.9fr] gap-4 border-b border-neutral-800 pb-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-500">
            <span>Sandbox Name</span>
            <span>Cost</span>
            <span>CPU (vCPU-H)</span>
            <span>Memory (GB-H)</span>
            <span className="text-right">Last Active</span>
          </div>
          {TOP_SANDBOXES.map((s) => (
            <div
              key={s.name}
              className="grid grid-cols-[1.6fr_1fr_1fr_1fr_0.9fr] items-center gap-4 border-b border-neutral-800/70 py-3.5 text-[14px]"
            >
              <span className="text-white">{s.name}</span>
              <span className="font-semibold text-white tabular-nums">{s.cost}</span>
              <span className="text-neutral-300 tabular-nums">{s.cpu}</span>
              <span className="text-neutral-300 tabular-nums">{s.memory}</span>
              <span className="flex items-center justify-end gap-1.5 text-[13px] text-neutral-500">
                {s.lastActive} <IconChevronRight />
              </span>
            </div>
          ))}
        </div>
        <button className="mt-4 w-full rounded-lg border border-neutral-800 py-2.5 text-[13px] font-medium text-neutral-300 hover:bg-neutral-900 transition-colors">
          View all sandboxes
        </button>
      </div>

      {/* Monthly Cost Breakdown */}
      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950 p-6">
        <div className="flex items-center justify-between gap-4">
          <h3 className="text-[16px] font-semibold text-white">Monthly Cost Breakdown</h3>
          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-2 rounded-lg border border-neutral-800 px-3 py-1.5 text-[12.5px] text-neutral-300 hover:bg-neutral-900 transition-colors">
              <IconFilter /> Filters
              <span className="rounded bg-neutral-800 px-1.5 py-0.5 text-[10px] text-neutral-400">3 selected</span>
            </button>
            <button className="inline-flex items-center gap-2 rounded-lg border border-neutral-800 px-3 py-1.5 text-[12.5px] text-neutral-300 hover:bg-neutral-900 transition-colors">
              Last 12 months <IconChevronDown />
            </button>
          </div>
        </div>
        <div className="mt-5">
          <MonthlyCostChart />
        </div>
        <div className="mt-4 flex items-center justify-center gap-6">
          {MONTHLY_SERIES.map((s) => (
            <span key={s.key} className="flex items-center gap-2 text-[12.5px] text-neutral-400">
              <span className="h-2 w-2 rounded-sm" style={{ background: s.color }} />
              {s.label}
            </span>
          ))}
        </div>
      </div>

      {/* Usage Insights */}
      <p className="mb-3 mt-8 text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-500">
        Usage Insights
      </p>
      <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-[16px] font-semibold text-white">Actionable insights</h3>
          <span className="text-[12px] text-neutral-500">Updated just now</span>
        </div>
        <ul className="mt-5 space-y-3.5">
          <Insight>
            <strong className="font-semibold text-white">CPU is your largest cost driver</strong> — 46% of
            this month's spend (<span className="text-white">$38.84</span>). Consider reducing vCPU
            allocation on sandboxes that idle overnight.
          </Insight>
          <Insight>
            Sandbox <strong className="font-semibold text-white">image-renderer-prod</strong> alone generated{" "}
            <span className="text-yellow-500">34% of total costs</span> ($28.43). It has been running
            continuously for 9 days with no idle periods.
          </Insight>
          <Insight>
            <span className="text-yellow-500">CPU usage spiked 28%</span> on June 8, peaking at $6.70/day
            (vs. your $4.80 daily average). This coincided with the{" "}
            <strong className="font-semibold text-white">ai-agent-runner</strong> sandbox starting a large
            batch job.
          </Insight>
          <Insight>
            <strong className="font-semibold text-white">6 sandboxes</strong> have had no activity in the
            past 48 hours but are still consuming resources. Auto-shutting them down could save an estimated{" "}
            <span className="text-green-500">$12/month</span>.
          </Insight>
          <Insight>
            You're on track to exceed your $120 budget by{" "}
            <span className="text-yellow-500">$111 this month</span>. Set a spending cap in Limits to prevent
            unexpected overages.
          </Insight>
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <button className="rounded-lg bg-blue-600 px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-blue-500 transition-colors">
            Review inactive sandboxes
          </button>
          <button className="rounded-lg border border-neutral-700 px-3.5 py-2 text-[12.5px] font-medium text-neutral-200 hover:bg-neutral-900 transition-colors">
            Set a spending cap
          </button>
          <button className="rounded-lg border border-neutral-700 px-3.5 py-2 text-[12.5px] font-medium text-neutral-200 hover:bg-neutral-900 transition-colors">
            Enable auto-shutdown
          </button>
        </div>
      </div>
    </div>
  );
}

function Insight({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-3 text-[13.5px] leading-[1.6] text-neutral-400">
      <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-neutral-600" />
      <span>{children}</span>
    </li>
  );
}

function IconExport() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
  );
}
function IconCalendar() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
    </svg>
  );
}
function IconChevronRight() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="m9 6 6 6-6 6" />
    </svg>
  );
}
function IconChevronDown() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
    </svg>
  );
}
function IconFilter() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6h16.5M6.75 12h10.5m-7.5 6h4.5" />
    </svg>
  );
}
