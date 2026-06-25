"use client";

import { useState } from "react";
import { LogHistogram, type Range } from "./LogHistogram";
import { fullTime, chipTime, N } from "./logsData";

const QUICK = [
  { label: "Errors", color: "#EF4444" },
  { label: "Warnings", color: "#EAB308" },
  { label: "Info", color: "#0EA5E9" },
  { label: "404s", color: "#F59E0B" },
  { label: "500s", color: "#EF4444" },
];

type Row = { time: string; level: "ERROR" | "WARN"; status: string; sandbox: string; host: string; request: string; message: string };
const ROWS: Row[] = [
  { time: "Jan 16 1:18:42.742", level: "ERROR", status: "500", sandbox: "agent-prod", host: "ip-10-0-1-23", request: "/middleware/edge/ssr-pages-router", message: "Unhandled exception in render" },
  { time: "Jan 16 1:18:40.671", level: "WARN", status: "500", sandbox: "agent-prod", host: "ip-10-0-1-23", request: "/middleware/edge/isr-pages-router", message: "Cache stale, revalidating" },
  { time: "Jan 16 1:18:36.231", level: "ERROR", status: "500", sandbox: "agent-prod", host: "ip-10-0-1-23", request: "/edge/ssr-pages-router", message: "Page not found" },
  { time: "Jan 16 1:18:32.892", level: "WARN", status: "500", sandbox: "agent-prod", host: "ip-10-0-1-23", request: "/middleware/ssr-with-cache-pages-router", message: "High response time: 1200ms" },
  { time: "Jan 16 1:18:29.817", level: "ERROR", status: "500", sandbox: "agent-prod", host: "ip-10-0-1-23", request: "/middleware/ssr-pages-router", message: "Request failed" },
];

const LEVEL_COLOR = { ERROR: "#EF4444", WARN: "#EAB308" } as const;

export function LogsScreen() {
  const [range, setRange] = useState<Range>({ start: 15, end: 30 });
  const [filters, setFilters] = useState([
    "Sandbox: agent-prod",
    "Level: Error, Warning",
    "Status: 500",
  ]);

  const timeChip = `Time: ${chipTime(range.start)} – ${chipTime(range.end)}`;

  return (
    <div className="px-10 py-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[30px] font-semibold text-white" style={{ letterSpacing: "-0.75px" }}>Logs</h1>
          <p className="mt-1 text-[14px] text-neutral-400">Stream, search, and analyze sandbox logs in real-time.</p>
        </div>
        <div className="flex items-center gap-2 pt-1">
          <button className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-3.5 py-2 text-[13px] font-medium text-white hover:bg-neutral-900 transition-colors">
            <Bookmark /> Saved Views
          </button>
          <button className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-700 text-neutral-400 hover:bg-neutral-900 hover:text-white transition-colors"><Dots /></button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="mt-7 flex items-center gap-2">
        <Dropdown icon={<Clock />} label="Last 30 Minutes" />
        <Dropdown icon={<Cube />} label="All Sandboxes" />
        <Dropdown icon={<Server />} label="All Hosts" />
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"><Search /></span>
          <input placeholder="Search logs..." className="h-9 w-full rounded-lg border border-neutral-800 bg-neutral-950 pl-9 pr-8 text-[13px] text-white placeholder:text-neutral-500 focus:border-neutral-700 focus:outline-none" />
          <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-neutral-700 px-1 text-[10px] text-neutral-500">K</kbd>
        </div>
        <button className="inline-flex items-center gap-1.5 rounded-lg border border-green-500/40 bg-green-500/10 px-3 py-2 text-[12px] font-medium text-green-500">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" /> LIVE
        </button>
        <button className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-800 text-neutral-400 hover:bg-neutral-900 hover:text-white transition-colors"><Refresh /></button>
      </div>

      {/* Quick filters */}
      <div className="mt-4 flex items-center gap-2">
        <span className="text-[12px] text-neutral-400">Quick filters:</span>
        {QUICK.map((q) => (
          <button key={q.label} className="inline-flex items-center gap-1.5 rounded-full border border-neutral-800 px-3 py-1 text-[12px] text-neutral-300 hover:bg-neutral-900 transition-colors">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: q.color }} /> {q.label}
          </button>
        ))}
      </div>

      {/* Histogram */}
      <div className="mt-5 rounded-xl border border-neutral-800 bg-neutral-950 p-5">
        <div className="flex items-center justify-between">
          <span className="text-[13px] font-medium text-white tabular-nums">{fullTime(range.start)} – {fullTime(range.end)}</span>
          <div className="flex items-center gap-2 text-[12px] text-neutral-400">
            View as
            <div className="flex items-center gap-0.5 rounded-md border border-neutral-800 p-0.5">
              <span className="grid h-6 w-6 place-items-center rounded bg-neutral-800 text-white"><BarIcon /></span>
              <span className="grid h-6 w-6 place-items-center rounded text-neutral-500"><LineIcon /></span>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <LogHistogram range={range} onChange={setRange} />
        </div>
        <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-neutral-500">
          <span>Drag to select time range</span><span className="text-neutral-700">•</span>
          <span>Scroll to zoom</span><span className="text-neutral-700">•</span>
          <span>Click bar to center</span>
        </div>
      </div>

      {/* Active filters */}
      <div className="mt-5 flex items-center gap-2">
        <span className="text-[12px] text-neutral-500">Active filters ({filters.length + 1})</span>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-neutral-800 bg-neutral-900 px-2.5 py-1 text-[12px] text-white tabular-nums">
          {timeChip}
          <button onClick={() => setRange({ start: 0, end: N - 1 })} className="text-neutral-500 hover:text-white"><X /></button>
        </span>
        {filters.map((f) => (
          <span key={f} className="inline-flex items-center gap-1.5 rounded-md border border-neutral-800 bg-neutral-900 px-2.5 py-1 text-[12px] text-neutral-200">
            {f}
            <button onClick={() => setFilters((p) => p.filter((x) => x !== f))} className="text-neutral-500 hover:text-white"><X /></button>
          </span>
        ))}
        <button onClick={() => setFilters([])} className="ml-1 text-[12px] text-neutral-500 hover:text-neutral-300">Clear all</button>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-hidden rounded-xl border border-neutral-800">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-800 text-left">
              <th className="w-10 px-4 py-3"><input type="checkbox" className="accent-neutral-600" /></th>
              {["Time", "Level", "Status", "Sandbox", "Host", "Request", "Message"].map((h) => (
                <th key={h} className="px-3 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-500">{h}</th>
              ))}
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r, i) => (
              <tr key={i} className="border-b border-neutral-900 align-top last:border-0 hover:bg-neutral-950/60 transition-colors">
                <td className="px-4 py-3.5 text-neutral-600"><Chevron /></td>
                <td className="px-3 py-3.5 font-mono text-[12px] text-white whitespace-nowrap">{r.time}</td>
                <td className="px-3 py-3.5">
                  <span className="rounded px-1.5 py-0.5 text-[11px] font-semibold" style={{ color: LEVEL_COLOR[r.level], background: `${LEVEL_COLOR[r.level]}1a` }}>{r.level}</span>
                </td>
                <td className="px-3 py-3.5 font-mono text-[12px] font-semibold text-red-500">{r.status}</td>
                <td className="px-3 py-3.5 text-[12px] text-neutral-400">{r.sandbox}</td>
                <td className="px-3 py-3.5 font-mono text-[12px] text-neutral-400">{r.host}</td>
                <td className="px-3 py-3.5 font-mono text-[12px] text-neutral-300">{r.request}</td>
                <td className="px-3 py-3.5 text-[12px] text-neutral-400">{r.message}</td>
                <td className="px-2 py-3.5 text-neutral-600"><ChevronRight /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center justify-center gap-2 py-4 text-[13px] text-white">
          Load more logs..... <Spinner />
        </div>
      </div>
    </div>
  );
}

// ── small components ──
function Dropdown({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button className="inline-flex items-center gap-2 rounded-lg border border-neutral-800 bg-neutral-950 px-3 py-2 text-[13px] text-neutral-200 hover:bg-neutral-900 transition-colors">
      <span className="text-neutral-500">{icon}</span>
      {label}
      <span className="text-neutral-500"><Chevron /></span>
    </button>
  );
}

// ── icons ──
const s = "h-4 w-4";
function Bookmark() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M17.593 3.322c1.1.128 1.907 1.077 1.907 2.185V21L12 17.25 4.5 21V5.507c0-1.108.806-2.057 1.907-2.185a48.507 48.507 0 0 1 11.186 0Z" /></svg>; }
function Dots() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" /></svg>; }
function Clock() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>; }
function Cube() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" /></svg>; }
function Server() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M21.75 17.25v-.228a4.5 4.5 0 0 0-.12-1.03l-2.268-9.64a3.375 3.375 0 0 0-3.285-2.602H7.923a3.375 3.375 0 0 0-3.285 2.602l-2.268 9.64a4.5 4.5 0 0 0-.12 1.03v.228m19.5 0a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3m19.5 0a3 3 0 0 0-3-3H5.25a3 3 0 0 0-3 3m16.5 0h.008v.008h-.008v-.008Zm-3 0h.008v.008h-.008v-.008Z" /></svg>; }
function Search() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>; }
function Refresh() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" /></svg>; }
function BarIcon() { return <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" /></svg>; }
function LineIcon() { return <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.307a11.95 11.95 0 0 1 5.814-5.519l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" /></svg>; }
function X() { return <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>; }
function Chevron() { return <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>; }
function ChevronRight() { return <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" /></svg>; }
function Spinner() { return <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin text-neutral-500" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" d="M12 3a9 9 0 1 0 9 9" /></svg>; }
