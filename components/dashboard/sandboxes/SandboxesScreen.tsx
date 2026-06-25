"use client";

import { useState } from "react";
import { SandboxActivityChart } from "./SandboxActivityChart";
import { LiveLogsPanel } from "./LiveLogsPanel";

// ── Sample data (matches the design; real data wired in a later pass) ──
const SANDBOXES = [
  { name: "agent-eval-prod", id: "sbx_9f2e1a", status: "running", template: "code-interpreter", runtime: "4h 23m", lastActive: "now", cost: "$0.18", rate: "$0.041" },
  { name: "browser-scrape-eu", id: "sbx_4a7c02", status: "running", template: "browser-chromium", runtime: "1h 58m", lastActive: "now", cost: "$0.11", rate: "$0.058" },
  { name: "ci-test-runner", id: "sbx_d31a88", status: "running", template: "node-22", runtime: "41m", lastActive: "2 min ago", cost: "$0.02", rate: "$0.024" },
  { name: "rag-indexer", id: "sbx_77e0c4", status: "running", template: "python-3.12", runtime: "12m", lastActive: "now", cost: "$0.00", rate: "$0.024" },
  { name: "finetune-monitor", id: "sbx_a5f961", status: "sleeping", template: "gpu-a10g", runtime: "23h 50m", lastActive: "38 min ago", cost: "$0.14", rate: "$0.006" },
  { name: "demo-playground", id: "sbx_be20d7", status: "sleeping", template: "code-interpreter", runtime: "2d 0h", lastActive: "3h ago", cost: "$0.29", rate: "$0.006" },
];

const STATUS_COLOR: Record<string, string> = {
  running: "#22C55E",
  sleeping: "#EAB308",
  stopped: "#737373",
  error: "#EF4444",
};

const FILTERS = ["all", "running", "sleeping", "stopped", "error"] as const;
type Filter = (typeof FILTERS)[number];

export function SandboxesScreen() {
  const [tab, setTab] = useState<"monitoring" | "list">("monitoring");

  return (
    <div className="px-10 py-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[30px] font-semibold text-white" style={{ letterSpacing: "-0.75px" }}>
            Sandboxes
          </h1>
          <p className="mt-1 text-[14px] text-neutral-400">What&apos;s running, what it costs, and what needs attention.</p>
        </div>
        <div className="flex items-center gap-3 pt-1">
          <button className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-3.5 py-2 text-[13px] font-medium text-white hover:bg-neutral-900 transition-colors">
            <DocIcon /> Docs
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-black hover:bg-neutral-200 transition-colors">
            <PlusIcon /> Create sandbox
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-7 flex items-center gap-7 border-b border-neutral-800">
        <Tab active={tab === "monitoring"} onClick={() => setTab("monitoring")} icon={<BoltIcon />} label="Monitoring" />
        <Tab active={tab === "list"} onClick={() => setTab("list")} icon={<ListIcon />} label="List" />
      </div>

      {tab === "monitoring" ? <Monitoring /> : <SandboxList />}
    </div>
  );
}

// ── Tabs ──────────────────────────────────────────────────────────────
function Tab({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`-mb-px flex items-center gap-2 border-b-2 pb-3 text-[14px] transition-colors ${
        active ? "border-white font-medium text-white" : "border-transparent text-neutral-500 hover:text-neutral-300"
      }`}
    >
      <span className={active ? "text-white" : "text-neutral-500"}>{icon}</span>
      {label}
    </button>
  );
}

// ── Monitoring tab ────────────────────────────────────────────────────
function Monitoring() {
  return (
    <>
      <div className="mt-7 grid grid-cols-4 gap-4">
        <StatCard label="Running Sandboxes" labelRight={<span className="h-2 w-2 rounded-full bg-green-500" />} value="4" sub={<span className="text-neutral-500">+1 vs an hour ago</span>} />
        <StatCard
          label="Concurrent"
          labelRight={<span className="text-[10px] font-bold uppercase tracking-wide text-neutral-500">Limit 20</span>}
          value={<><span>6</span><span className="text-[20px] font-normal text-neutral-600"> / 20</span></>}
          sub={<div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-neutral-800"><div className="h-full rounded-full bg-white" style={{ width: "30%" }} /></div>}
        />
        <StatCard label="Start Rate / sec" value="0.42" sub={<span className="text-neutral-500">5-sec average</span>} />
        <StatCard label="Cost Today" value="$4.87" sub={<><span className="text-yellow-500">62%</span><span className="text-neutral-500"> of daily budget</span></>} />
      </div>

      {/* Activity chart */}
      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-5">
            <h3 className="text-[14px] font-semibold text-white">Sandbox Activity</h3>
            <Legend color="#22C55E" label="running" />
            <Legend color="#F59E0B" label="sleeping" />
            <Legend color="#737373" label="stopped" />
          </div>
          <RangeToggle />
        </div>
        <div className="mt-5">
          <SandboxActivityChart />
        </div>
      </div>
    </>
  );
}

function StatCard({ label, labelRight, value, sub }: { label: string; labelRight?: React.ReactNode; value: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-5">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-500">{label}</span>
        {labelRight}
      </div>
      <div className="mt-4 text-[36px] font-semibold leading-none text-white tabular-nums">{value}</div>
      <div className="mt-3 text-[12px]">{sub}</div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-[12px] text-neutral-400">
      <span className="h-0.5 w-3.5 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

function RangeToggle() {
  const ranges = ["1H", "6H", "24H", "30D"];
  const [active, setActive] = useState("24H");
  return (
    <div className="flex items-center gap-1 rounded-lg border border-neutral-800 p-0.5">
      {ranges.map((r) => (
        <button
          key={r}
          onClick={() => setActive(r)}
          className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
            active === r ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300"
          }`}
        >
          {r}
        </button>
      ))}
    </div>
  );
}

// ── List tab ──────────────────────────────────────────────────────────
function SandboxList() {
  const [filter, setFilter] = useState<Filter>("all");
  const rows = SANDBOXES.filter((s) => filter === "all" || s.status === filter);

  return (
    <div className="mt-7">
      {/* Toolbar */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"><SearchIcon /></span>
          <input
            placeholder="Search sandboxes..."
            className="h-9 w-full rounded-lg border border-neutral-800 bg-neutral-950 pl-9 pr-3 text-[13px] text-white placeholder:text-neutral-500 focus:border-neutral-700 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-3 py-1.5 text-[12px] capitalize transition-colors ${
                filter === f ? "bg-neutral-800 text-white" : "text-neutral-400 hover:text-neutral-200"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
        <span className="ml-auto text-[12px] text-neutral-500 tabular-nums">{rows.length} of {SANDBOXES.length}</span>
      </div>

      {/* Table */}
      <div className="mt-5 overflow-hidden rounded-xl border border-neutral-800">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-800 text-left">
              {["Sandbox", "Status", "Template", "Runtime", "Last Active", "Cost", "$/Hr"].map((h, i) => (
                <th
                  key={h}
                  className={`px-5 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-500 ${i >= 3 ? "text-right" : ""}`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id} className="border-b border-neutral-900 last:border-0 hover:bg-neutral-950/60 transition-colors">
                <td className="px-5 py-3.5">
                  <div className="text-[14px] font-semibold text-white">{s.name}</div>
                  <div className="font-mono text-[11px] text-neutral-500">{s.id}</div>
                </td>
                <td className="px-5 py-3.5">
                  <span className="inline-flex items-center gap-2 text-[13px] text-neutral-300">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_COLOR[s.status] }} />
                    {s.status}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-[13px] text-neutral-400">{s.template}</td>
                <td className="px-5 py-3.5 text-right text-[13px] tabular-nums text-white">{s.runtime}</td>
                <td className="px-5 py-3.5 text-right text-[13px] text-neutral-400">{s.lastActive}</td>
                <td className="px-5 py-3.5 text-right text-[13px] tabular-nums text-white">{s.cost}</td>
                <td className="px-5 py-3.5 text-right text-[13px] tabular-nums text-neutral-400">{s.rate}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Live logs */}
      <LiveLogsPanel />
    </div>
  );
}

// ── Icons ─────────────────────────────────────────────────────────────
function DocIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>;
}
function PlusIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>;
}
function BoltIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" /></svg>;
}
function ListIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" /></svg>;
}
function SearchIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>;
}
