"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { getRunLogs, type RunRow, type RunLogLine } from "@/lib/actions/runs";

const STATUS_COLOR: Record<string, string> = {
  ok: "#22C55E",
  error: "#EF4444",
  timeout: "#F59E0B",
};

// Per-line severity from sandbox_logs.level (with sensible fallbacks).
const LEVEL_COLOR: Record<string, string> = {
  info: "#0EA5E9",
  success: "#22C55E",
  warn: "#F59E0B",
  error: "#EF4444",
};
const SYSTEM_COLOR = "#A855F7";
const NEUTRAL = "#D4D4D8";

// Resolve a line's effective level: explicit level, else infer from stream.
function lineLevel(line: RunLogLine): string {
  if (line.level) return line.level;
  if (line.stream === "stderr") return "error";
  return "info";
}
function lineTag(line: RunLogLine): string {
  if (line.stream === "system") return "system";
  return (line.level ?? line.stream).toUpperCase();
}

const STATUS_FILTERS = ["all", "ok", "error", "timeout"] as const;
const KIND_FILTERS = ["all", "run", "exec"] as const;

function timeLabel(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}
function durationLabel(ms: number | null) {
  if (ms == null) return "—";
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

export function LogsScreen({ runs, userId }: { runs: RunRow[]; userId: string }) {
  const router = useRouter();
  const [liveRuns, setLiveRuns] = useState<RunRow[]>([]);
  const [statusFilter, setStatusFilter] = useState<(typeof STATUS_FILTERS)[number]>("all");
  const [kindFilter, setKindFilter] = useState<(typeof KIND_FILTERS)[number]>("all");
  const [query, setQuery] = useState("");

  const [expanded, setExpanded] = useState<string | null>(null);
  const [logsByRun, setLogsByRun] = useState<Record<string, RunLogLine[]>>({});
  const [loadingRun, setLoadingRun] = useState<string | null>(null);
  const logChannel = useRef<RealtimeChannel | null>(null);

  const propIds = useMemo(() => new Set(runs.map((r) => r.id)), [runs]);

  // Drop optimistic/live rows the server now has.
  useEffect(() => {
    setLiveRuns((prev) => prev.filter((r) => !propIds.has(r.id)));
  }, [propIds]);

  const allRuns = useMemo(
    () => [...liveRuns.filter((r) => !propIds.has(r.id)), ...runs],
    [liveRuns, runs, propIds]
  );

  // Realtime: new/updated runs → debounced refresh from the DB (source of truth).
  useEffect(() => {
    if (!userId) return;
    const supabase = createClient();
    let timer: ReturnType<typeof setTimeout> | null = null;
    const channel = supabase
      .channel(`sandbox_runs_${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "sandbox_runs", filter: `user_id=eq.${userId}` },
        () => {
          if (timer) clearTimeout(timer);
          timer = setTimeout(() => router.refresh(), 400);
        }
      )
      .subscribe();
    return () => {
      if (timer) clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [userId, router]);

  // Expand a run: fetch its output once, then live-tail new lines for that run.
  const toggle = useCallback(
    async (id: string) => {
      // Collapse current
      if (logChannel.current) {
        createClient().removeChannel(logChannel.current);
        logChannel.current = null;
      }
      if (expanded === id) {
        setExpanded(null);
        return;
      }
      setExpanded(id);

      if (!logsByRun[id]) {
        setLoadingRun(id);
        const lines = await getRunLogs(id);
        setLogsByRun((prev) => ({ ...prev, [id]: lines }));
        setLoadingRun(null);
      }

      const supabase = createClient();
      logChannel.current = supabase
        .channel(`sandbox_logs_${id}`)
        .on(
          "postgres_changes",
          { event: "INSERT", schema: "public", table: "sandbox_logs", filter: `run_id=eq.${id}` },
          (payload) => {
            const n = payload.new as { id: string; stream: string | null; level: string | null; content: string | null; ts: string };
            setLogsByRun((prev) => ({
              ...prev,
              [id]: [...(prev[id] ?? []), { id: n.id, stream: n.stream ?? "stdout", level: n.level, content: n.content ?? "", ts: n.ts }],
            }));
          }
        )
        .subscribe();
    },
    [expanded, logsByRun]
  );

  useEffect(() => {
    return () => {
      if (logChannel.current) createClient().removeChannel(logChannel.current);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRuns.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (kindFilter !== "all" && r.kind !== kindFilter) return false;
      if (q && !r.command.toLowerCase().includes(q) && !r.sandboxName.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allRuns, statusFilter, kindFilter, query]);

  return (
    <div className="px-10 py-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[30px] font-semibold text-white" style={{ letterSpacing: "-0.75px" }}>Logs</h1>
          <p className="mt-1 text-[14px] text-neutral-400">Execution history and output from your sandboxes.</p>
        </div>
        <div className="flex items-center gap-2 pt-1">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-green-500/40 bg-green-500/10 px-3 py-2 text-[12px] font-medium text-green-500">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" /> LIVE
          </span>
          <button
            onClick={() => router.refresh()}
            className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-700 text-neutral-400 hover:bg-neutral-900 hover:text-white transition-colors"
          >
            <Refresh />
          </button>
        </div>
      </div>

      {/* Toolbar */}
      <div className="mt-7 flex items-center gap-2">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"><Search /></span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by command or sandbox..."
            className="h-9 w-full rounded-lg border border-neutral-800 bg-neutral-950 pl-9 pr-3 text-[13px] text-white placeholder:text-neutral-500 focus:border-neutral-700 focus:outline-none"
          />
        </div>
        <Segmented options={KIND_FILTERS} value={kindFilter} onChange={setKindFilter} />
        <Segmented options={STATUS_FILTERS} value={statusFilter} onChange={setStatusFilter} />
        <span className="ml-1 text-[12px] text-neutral-500 tabular-nums">{filtered.length} runs</span>
      </div>

      {/* Table */}
      <div className="mt-5 overflow-hidden rounded-xl border border-neutral-800">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-800 bg-neutral-950 text-left">
              <th className="w-9" />
              {["Time", "Sandbox", "Kind", "Language", "Command", "Status", "Exit", "Duration"].map((h, i) => (
                <th key={h} className={`px-3 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-500 ${i >= 6 ? "text-right" : ""}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="bg-black px-5 py-16 text-center">
                  <p className="text-[14px] text-neutral-300">No runs yet</p>
                  <p className="mt-1 text-[13px] text-neutral-500">Executions from <span className="font-mono">/run</span> and <span className="font-mono">/exec</span> will appear here.</p>
                </td>
              </tr>
            ) : (
              filtered.map((r) => (
                <RunRowView
                  key={r.id}
                  run={r}
                  open={expanded === r.id}
                  lines={logsByRun[r.id]}
                  loading={loadingRun === r.id}
                  onToggle={() => toggle(r.id)}
                />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RunRowView({
  run,
  open,
  lines,
  loading,
  onToggle,
}: {
  run: RunRow;
  open: boolean;
  lines: RunLogLine[] | undefined;
  loading: boolean;
  onToggle: () => void;
}) {
  const color = STATUS_COLOR[run.status] ?? "#737373";
  return (
    <>
      <tr onClick={onToggle} className="cursor-pointer border-b border-neutral-900 align-middle last:border-0 hover:bg-neutral-950/70">
        <td className="px-3 py-3.5 text-neutral-600">
          <span className={`inline-block transition-transform ${open ? "rotate-90" : ""}`}><ChevronRight /></span>
        </td>
        <td className="px-3 py-3.5 font-mono text-[12px] whitespace-nowrap text-neutral-300">{timeLabel(run.startedAt)}</td>
        <td className="px-3 py-3.5 text-[13px] text-white">{run.sandboxName}</td>
        <td className="px-3 py-3.5"><span className="rounded bg-neutral-800 px-1.5 py-0.5 font-mono text-[11px] text-neutral-300">{run.kind}</span></td>
        <td className="px-3 py-3.5 text-[12px] text-neutral-400">{run.language ?? "—"}</td>
        <td className="max-w-[280px] truncate px-3 py-3.5 font-mono text-[12px] text-neutral-300">{run.command}</td>
        <td className="px-3 py-3.5">
          <span className="inline-flex items-center gap-1.5 text-[12px] capitalize" style={{ color }}>
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} /> {run.status}
          </span>
        </td>
        <td className="px-3 py-3.5 text-right font-mono text-[12px] tabular-nums" style={{ color: run.exitCode === 0 ? "#22C55E" : run.exitCode == null ? "#737373" : "#EF4444" }}>
          {run.exitCode ?? "—"}
        </td>
        <td className="px-3 py-3.5 text-right font-mono text-[12px] tabular-nums text-neutral-300">{durationLabel(run.durationMs)}</td>
      </tr>
      {open && (
        <tr className="border-b border-neutral-900 bg-black">
          <td colSpan={9} className="px-5 py-4">
            <div className="max-h-[360px] overflow-y-auto rounded-lg border border-neutral-800 bg-neutral-950 px-4 py-3 font-mono text-[12px] leading-6">
              {loading ? (
                <span className="text-neutral-500">Loading output…</span>
              ) : !lines || lines.length === 0 ? (
                <span className="text-neutral-600">No output for this run.</span>
              ) : (
                lines.map((l) => {
                  const isSystem = l.stream === "system";
                  const level = lineLevel(l);
                  const tagColor = isSystem ? SYSTEM_COLOR : LEVEL_COLOR[level] ?? NEUTRAL;
                  // WARN/ERROR messages inherit the level color; others stay neutral.
                  const msgColor = !isSystem && (level === "warn" || level === "error") ? tagColor : NEUTRAL;
                  return (
                    <div key={l.id} className="flex gap-3">
                      <span className="w-16 shrink-0 font-semibold uppercase" style={{ color: tagColor }}>{lineTag(l)}</span>
                      <span className="whitespace-pre-wrap" style={{ color: isSystem ? NEUTRAL : msgColor }}>{l.content}</span>
                    </div>
                  );
                })
              )}
              {open && <span className="cursor" />}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function Segmented<T extends string>({ options, value, onChange }: { options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex items-center gap-0.5 rounded-lg border border-neutral-800 p-0.5">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={`rounded-md px-2.5 py-1 text-[11px] font-medium capitalize transition-colors ${
            value === o ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300"
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

const s = "h-4 w-4";
function Search() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>; }
function Refresh() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99" /></svg>; }
function ChevronRight() { return <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" /></svg>; }
