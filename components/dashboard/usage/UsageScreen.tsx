"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { UsageTrendChart } from "./UsageTrendChart";
import { MonthlyCostChart } from "./MonthlyCostChart";
import { RESOURCE_META, MONTHLY_SERIES } from "./usageData";
import type { UsageMetrics, UsageRange, UsageResource } from "@/lib/actions/usageMeters";

const COLOR: Record<UsageResource, string> = Object.fromEntries(RESOURCE_META.map((r) => [r.key, r.color])) as Record<UsageResource, string>;

function fmtUsd(v: number) {
  if (v === 0) return "$0.00";
  if (Math.abs(v) < 0.01) return `$${v.toFixed(4)}`;
  return `$${v.toFixed(2)}`;
}
function fmtNum(v: number) {
  return v.toLocaleString("en-US", { maximumFractionDigits: 1 });
}

export function UsageScreen({ data, userId }: { data: UsageMetrics; userId: string }) {
  const router = useRouter();
  const [range, setRange] = useState<UsageRange>("30D");
  const [metric, setMetric] = useState<"usage" | "cost">("usage");
  const [visible, setVisible] = useState<Record<UsageResource, boolean>>({ cpu: true, ram: true, disk: true });
  const allOn = RESOURCE_META.every((r) => visible[r.key]);

  // Live-tick: as usage_meters buckets accrue (INSERT new / UPDATE current),
  // Realtime pushes the change and we recompute via a debounced refresh.
  useEffect(() => {
    if (!userId) return;
    const supabase = createClient();
    let timer: ReturnType<typeof setTimeout> | null = null;
    const channel = supabase
      .channel(`usage_meters_${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "usage_meters", filter: `user_id=eq.${userId}` },
        () => {
          if (timer) clearTimeout(timer);
          timer = setTimeout(() => router.refresh(), 5000);
        }
      )
      .subscribe();
    return () => {
      if (timer) clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [userId, router]);

  const monthName = new Date().toLocaleDateString("en-US", { month: "long" });
  const breakdown: { key: UsageResource; pct: number }[] = [
    { key: "cpu", pct: data.breakdown.cpu },
    { key: "ram", pct: data.breakdown.ram },
    { key: "disk", pct: data.breakdown.disk },
  ];

  function toggle(k: UsageResource) { setVisible((v) => ({ ...v, [k]: !v[k] })); }
  function setAll() { const n = !allOn; setVisible({ cpu: n, ram: n, disk: n }); }

  return (
    <div className="px-10 py-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[30px] font-semibold text-white" style={{ letterSpacing: "-0.75px" }}>Usage</h1>
          <p className="mt-1 text-[14px] text-neutral-400">{monthName} {new Date().getFullYear()} · resets monthly on the 1st.</p>
        </div>
        <button className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-neutral-700 px-3.5 py-2 text-[13px] font-medium text-white hover:bg-neutral-900 transition-colors">
          <IconExport /> Export CSV
        </button>
      </div>

      {/* Resource Usage cards */}
      <div className="mt-7 rounded-xl border border-neutral-800 bg-neutral-950 p-6">
        <h3 className="text-[16px] font-semibold text-white">Resource Usage</h3>
        <div className="mt-6 grid grid-cols-5 gap-6">
          <Stat label="Total Cost" value={fmtUsd(data.totalCostUsd)} />
          <Stat label="Sandboxes" value={String(data.sandboxCount)} />
          <Stat label="CPU" value={fmtNum(data.vcpuHours)} unit="vCPU-h" />
          <Stat label="RAM" value={fmtNum(data.ramGbHours)} unit="GB-h" />
          <Stat label="Disk" value={fmtNum(data.diskGbHours)} unit="GB-h" />
        </div>
      </div>

      {/* Resource Breakdown */}
      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950 p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-[16px] font-semibold text-white">Resource Breakdown</h3>
            <p className="mt-1 text-[13px] text-neutral-500">See where your infrastructure cost is coming from.</p>
          </div>
        </div>
        {data.totalCostUsd > 0 ? (
          <>
            <div className="mt-5 flex h-2.5 overflow-hidden rounded-full bg-neutral-800">
              {breakdown.map((b) => (
                <div key={b.key} style={{ width: `${b.pct}%`, background: COLOR[b.key] }} />
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2">
              {breakdown.map((b) => {
                const meta = RESOURCE_META.find((r) => r.key === b.key)!;
                return (
                  <span key={b.key} className="flex items-center gap-2 text-[12.5px] text-neutral-400">
                    <span className="h-2 w-2 rounded-full" style={{ background: meta.color }} /> {meta.label} {b.pct}%
                  </span>
                );
              })}
            </div>
          </>
        ) : (
          <p className="mt-5 text-[13px] text-neutral-500">No cost recorded this month yet.</p>
        )}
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
                <button key={r} onClick={() => setRange(r)} className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${range === r ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300"}`}>{r}</button>
              ))}
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-neutral-800 p-0.5">
              {(["usage", "cost"] as const).map((m) => (
                <button key={m} onClick={() => setMetric(m)} className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition-colors ${metric === m ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300"}`}>{m}</button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button onClick={setAll} className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${allOn ? "bg-neutral-800 text-white" : "bg-neutral-900 text-neutral-500 hover:text-neutral-300"}`}>All</button>
          {RESOURCE_META.map((r) => (
            <button key={r.key} onClick={() => toggle(r.key)} className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${visible[r.key] ? "bg-neutral-900 text-neutral-200" : "text-neutral-600 hover:text-neutral-400"}`}>
              <span className="h-2 w-2 rounded-full" style={{ background: visible[r.key] ? r.color : "#3f3f46" }} /> {r.label}
            </button>
          ))}
        </div>

        <div className="mt-5">
          <UsageTrendChart points={data.trend[range]} metric={metric} visible={visible} />
        </div>
      </div>

      {/* Top Sandboxes */}
      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950 p-6">
        <h3 className="text-[16px] font-semibold text-white">Top Sandboxes</h3>
        <p className="mt-1 text-[13px] text-neutral-500">Which workloads are consuming the most resources.</p>
        {data.topSandboxes.length === 0 ? (
          <p className="mt-5 text-[13px] text-neutral-500">No sandbox usage recorded this month.</p>
        ) : (
          <div className="mt-5">
            <div className="grid grid-cols-[1.8fr_1fr_1fr_1fr] gap-4 border-b border-neutral-800 pb-2.5 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-500">
              <span>Sandbox Name</span>
              <span className="text-right">Cost</span>
              <span className="text-right">CPU (vCPU-h)</span>
              <span className="text-right">RAM (GB-h)</span>
            </div>
            {data.topSandboxes.map((s) => (
              <div key={s.id} className="grid grid-cols-[1.8fr_1fr_1fr_1fr] items-center gap-4 border-b border-neutral-800/70 py-3.5 text-[14px]">
                <span className="truncate text-white">{s.name}</span>
                <span className="text-right font-semibold text-white tabular-nums">{fmtUsd(s.costUsd)}</span>
                <span className="text-right text-neutral-300 tabular-nums">{fmtNum(s.vcpuHours)}</span>
                <span className="text-right text-neutral-300 tabular-nums">{fmtNum(s.ramGbHours)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Monthly Cost Breakdown */}
      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950 p-6">
        <h3 className="text-[16px] font-semibold text-white">Monthly Cost Breakdown</h3>
        <div className="mt-5">
          <MonthlyCostChart data={data.monthly} />
        </div>
        <div className="mt-4 flex items-center justify-center gap-6">
          {MONTHLY_SERIES.map((s) => (
            <span key={s.key} className="flex items-center gap-2 text-[12.5px] text-neutral-400">
              <span className="h-2 w-2 rounded-sm" style={{ background: s.color }} /> {s.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit?: string }) {
  return (
    <div>
      <p className="text-[12.5px] text-neutral-500">{label}</p>
      <p className="mt-1.5 text-[26px] font-semibold leading-none text-white tabular-nums">
        {value}
        {unit && <span className="ml-1 text-[13px] font-normal text-neutral-500">{unit}</span>}
      </p>
    </div>
  );
}

function IconExport() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" />
    </svg>
  );
}
