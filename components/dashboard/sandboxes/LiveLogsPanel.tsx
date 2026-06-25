"use client";

import { useState } from "react";

type Level = "SUCCESS" | "INFO" | "WARN" | "ERROR";

const LEVEL_COLOR: Record<Level, string> = {
  SUCCESS: "#10B981",
  INFO: "#0EA5E9",
  WARN: "#EAB308",
  ERROR: "#EF4444",
};

// Messages for SUCCESS/INFO render neutral; WARN/ERROR inherit the level color (per design).
const MSG_NEUTRAL = "#D4D4D8";

const LOGS: { t: string; level: Level; msg: string }[] = [
  { t: "11:59:28", level: "SUCCESS", msg: "Agent eval score: 94.2%" },
  { t: "11:59:30", level: "SUCCESS", msg: "Output validated · 3 assertions passed" },
  { t: "11:59:35", level: "INFO", msg: "Agent task received: summarize_doc_v2" },
  { t: "11:59:39", level: "WARN", msg: "File descriptor limit approaching (1018/1024)" },
  { t: "11:59:42", level: "ERROR", msg: "Subprocess exited with code 1" },
  { t: "11:59:46", level: "ERROR", msg: "Subprocess exited with code 1" },
  { t: "11:59:49", level: "ERROR", msg: "Subprocess exited with code 1" },
  { t: "11:59:54", level: "WARN", msg: "Response latency 4.2s (p99 threshold: 3s)" },
  { t: "11:59:57", level: "WARN", msg: "File descriptor limit approaching (1018/1024)" },
  { t: "12:00:01", level: "WARN", msg: "File descriptor limit approaching (1018/1024)" },
  { t: "12:00:05", level: "SUCCESS", msg: "LLM inference started · claude-sonnet-4-6" },
  { t: "12:00:09", level: "SUCCESS", msg: "Output validated · 3 assertions passed" },
  { t: "12:00:12", level: "WARN", msg: "Retry attempt #1 (rate limit)" },
  { t: "12:00:16", level: "WARN", msg: "Context window at 87% capacity" },
  { t: "12:00:19", level: "WARN", msg: "Response latency 4.2s (p99 threshold: 3s)" },
];

export function LiveLogsPanel() {
  const [autoScroll, setAutoScroll] = useState(true);

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-3">
        <div className="flex items-center gap-3">
          <h3 className="text-[14px] font-semibold text-white">Live Sandbox Logs</h3>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-wide text-emerald-500">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
            STREAMING
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-600"><Search /></span>
            <input
              placeholder="Search logs..."
              className="h-8 w-48 rounded-md border border-neutral-800 bg-black pl-8 pr-8 text-[12px] text-neutral-300 placeholder:text-neutral-600 focus:border-neutral-700 focus:outline-none"
            />
            <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-neutral-700 px-1 text-[10px] text-neutral-500">K</kbd>
          </div>
          <button className="inline-flex items-center gap-1.5 text-[12px] text-neutral-400 hover:text-white transition-colors">
            View Full Terminal <External />
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-2.5">
        <button className="inline-flex items-center gap-2 rounded-md border border-neutral-800 px-2.5 py-1.5 text-[12px] text-neutral-200 hover:bg-neutral-900 transition-colors">
          <Cube /> agent-eval-prod <Chevron />
        </button>
        <div className="flex items-center gap-2">
          <ToolBtn icon={<Pause />} label="Pause" />
          <ToolBtn icon={<Clear />} label="Clear" />
          <ToolBtn icon={<Download />} label="Download" />
        </div>
      </div>

      {/* Terminal */}
      <div className="max-h-[360px] overflow-y-auto bg-black px-5 py-3 font-mono text-[12px] leading-6">
        {LOGS.map((l, i) => (
          <div key={i} className="flex gap-4">
            <span className="shrink-0 tabular-nums text-neutral-600">{l.t}</span>
            <span className="w-14 shrink-0 font-semibold" style={{ color: LEVEL_COLOR[l.level] }}>{l.level}</span>
            <span style={{ color: l.level === "WARN" || l.level === "ERROR" ? LEVEL_COLOR[l.level] : MSG_NEUTRAL }}>
              {l.msg}
            </span>
          </div>
        ))}
        <span className="cursor" />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-neutral-800 px-5 py-2.5">
        <button onClick={() => setAutoScroll((a) => !a)} className="flex items-center gap-2 text-[12px] text-neutral-400">
          <span className={`relative h-4 w-7 rounded-full transition-colors ${autoScroll ? "bg-emerald-500/80" : "bg-neutral-700"}`}>
            <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${autoScroll ? "left-3.5" : "left-0.5"}`} />
          </span>
          Auto-scroll
        </button>
        <span className="font-mono text-[11px] tracking-wide text-neutral-600">LINES {LOGS.length}</span>
      </div>
    </div>
  );
}

function ToolBtn({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <button className="inline-flex items-center gap-1.5 rounded-md border border-neutral-800 px-2.5 py-1.5 text-[12px] text-neutral-300 hover:bg-neutral-900 transition-colors">
      {icon} {label}
    </button>
  );
}

// ── Icons ──
const s = "h-3.5 w-3.5";
function Search() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>; }
function External() { return <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" /></svg>; }
function Cube() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" /></svg>; }
function Chevron() { return <svg viewBox="0 0 24 24" className="h-3 w-3 text-neutral-500" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>; }
function Pause() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" /></svg>; }
function Clear() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>; }
function Download() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>; }
