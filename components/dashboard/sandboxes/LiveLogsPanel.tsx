"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { getSandboxLogs, type RunLogLine } from "@/lib/actions/runs";

const LEVEL_COLOR: Record<string, string> = {
  info: "#0EA5E9",
  success: "#22C55E",
  warn: "#EAB308",
  error: "#EF4444",
};
const SYSTEM_COLOR = "#A855F7";
const NEUTRAL = "#D4D4D8";

function lineLevel(l: RunLogLine): string {
  if (l.level) return l.level;
  if (l.stream === "stderr") return "error";
  return "info";
}
function lineTag(l: RunLogLine): string {
  return l.stream === "system" ? "system" : (l.level ?? l.stream);
}
function clockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
}

export function LiveLogsPanel({ sandboxes }: { sandboxes: { id: string; name: string }[] }) {
  const [selectedId, setSelectedId] = useState<string | null>(sandboxes[0]?.id ?? null);
  const [lines, setLines] = useState<RunLogLine[]>([]);
  const [loading, setLoading] = useState(false);
  const [paused, setPaused] = useState(false);
  const [autoScroll, setAutoScroll] = useState(true);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const pausedRef = useRef(false);
  const bufferRef = useRef<RunLogLine[]>([]);
  pausedRef.current = paused;

  // Keep a valid selection as the sandbox list changes.
  useEffect(() => {
    if (sandboxes.length === 0) {
      setSelectedId(null);
    } else if (!selectedId || !sandboxes.some((s) => s.id === selectedId)) {
      setSelectedId(sandboxes[0].id);
    }
  }, [sandboxes, selectedId]);

  const selectedName = sandboxes.find((s) => s.id === selectedId)?.name ?? "—";

  // Initial fetch + Realtime subscription for the selected sandbox.
  useEffect(() => {
    if (channelRef.current) {
      createClient().removeChannel(channelRef.current);
      channelRef.current = null;
    }
    bufferRef.current = [];
    setLines([]);
    if (!selectedId) return;

    let cancelled = false;
    setLoading(true);
    getSandboxLogs(selectedId).then((initial) => {
      if (!cancelled) {
        setLines(initial);
        setLoading(false);
      }
    });

    const supabase = createClient();
    channelRef.current = supabase
      .channel(`sandbox_logs_live_${selectedId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "sandbox_logs", filter: `sandbox_id=eq.${selectedId}` },
        (payload) => {
          const n = payload.new as { id: string; stream: string | null; level: string | null; content: string | null; ts: string };
          const line: RunLogLine = { id: n.id, stream: n.stream ?? "stdout", level: n.level, content: n.content ?? "", ts: n.ts };
          if (pausedRef.current) {
            bufferRef.current.push(line); // hold while paused, flush on resume
          } else {
            setLines((prev) => [...prev, line]);
          }
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      if (channelRef.current) {
        createClient().removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [selectedId]);

  // Flush buffered lines when resuming.
  useEffect(() => {
    if (!paused && bufferRef.current.length > 0) {
      const buffered = bufferRef.current;
      bufferRef.current = [];
      setLines((prev) => [...prev, ...buffered]);
    }
  }, [paused]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? lines.filter((l) => l.content.toLowerCase().includes(q)) : lines;
  }, [lines, query]);

  // Auto-scroll to bottom on new lines.
  useEffect(() => {
    if (autoScroll && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [visible, autoScroll]);

  const download = useCallback(() => {
    const text = lines.map((l) => `${clockTime(l.ts)}\t${lineTag(l).toUpperCase()}\t${l.content}`).join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedName || "sandbox"}-logs.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [lines, selectedName]);

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-3">
        <div className="flex items-center gap-3">
          <h3 className="text-[14px] font-semibold text-white">Live Sandbox Logs</h3>
          <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium tracking-wide ${paused ? "text-neutral-500" : "text-emerald-500"}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${paused ? "bg-neutral-500" : "animate-pulse bg-emerald-500"}`} />
            {paused ? "PAUSED" : "STREAMING"}
          </span>
        </div>
        <div className="relative">
          <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-600"><Search /></span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search logs..."
            className="h-8 w-56 rounded-md border border-neutral-800 bg-black pl-8 pr-3 text-[12px] text-neutral-300 placeholder:text-neutral-600 focus:border-neutral-700 focus:outline-none"
          />
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-2.5">
        <div className="relative">
          <button
            onClick={() => setMenuOpen((o) => !o)}
            disabled={sandboxes.length === 0}
            className="inline-flex items-center gap-2 rounded-md border border-neutral-800 px-2.5 py-1.5 text-[12px] text-neutral-200 hover:bg-neutral-900 disabled:opacity-40 transition-colors"
          >
            <Cube /> {selectedName} <Chevron />
          </button>
          {menuOpen && sandboxes.length > 0 && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute left-0 top-full z-20 mt-1 max-h-64 w-56 overflow-y-auto rounded-lg border border-neutral-800 bg-neutral-900 p-1 shadow-xl">
                {sandboxes.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => { setSelectedId(s.id); setMenuOpen(false); }}
                    className={`block w-full truncate rounded-md px-2.5 py-1.5 text-left text-[12px] transition-colors ${
                      s.id === selectedId ? "bg-neutral-800 text-white" : "text-neutral-300 hover:bg-neutral-800"
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <ToolBtn onClick={() => setPaused((p) => !p)} icon={paused ? <Play /> : <Pause />} label={paused ? "Resume" : "Pause"} />
          <ToolBtn onClick={() => { setLines([]); bufferRef.current = []; }} icon={<Clear />} label="Clear" />
          <ToolBtn onClick={download} icon={<Download />} label="Download" />
        </div>
      </div>

      {/* Terminal */}
      <div ref={scrollRef} className="max-h-[360px] overflow-y-auto bg-black px-5 py-3 font-mono text-[12px] leading-6">
        {loading ? (
          <span className="text-neutral-500">Loading logs…</span>
        ) : visible.length === 0 ? (
          <span className="text-neutral-600">{selectedId ? "No logs yet for this sandbox." : "No sandbox selected."}</span>
        ) : (
          visible.map((l) => {
            const isSystem = l.stream === "system";
            const level = lineLevel(l);
            const tagColor = isSystem ? SYSTEM_COLOR : LEVEL_COLOR[level] ?? NEUTRAL;
            const msgColor = !isSystem && (level === "warn" || level === "error") ? tagColor : NEUTRAL;
            return (
              <div key={l.id} className="flex gap-4">
                <span className="shrink-0 tabular-nums text-neutral-600">{clockTime(l.ts)}</span>
                <span className="w-14 shrink-0 font-semibold uppercase" style={{ color: tagColor }}>{lineTag(l)}</span>
                <span className="whitespace-pre-wrap" style={{ color: isSystem ? NEUTRAL : msgColor }}>{l.content}</span>
              </div>
            );
          })
        )}
        {!paused && !loading && <span className="cursor" />}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-neutral-800 px-5 py-2.5">
        <button onClick={() => setAutoScroll((a) => !a)} className="flex items-center gap-2 text-[12px] text-neutral-400">
          <span className={`relative h-4 w-7 rounded-full transition-colors ${autoScroll ? "bg-emerald-500/80" : "bg-neutral-700"}`}>
            <span className={`absolute top-0.5 h-3 w-3 rounded-full bg-white transition-all ${autoScroll ? "left-3.5" : "left-0.5"}`} />
          </span>
          Auto-scroll
        </button>
        <span className="font-mono text-[11px] tracking-wide text-neutral-600">LINES {lines.length}</span>
      </div>
    </div>
  );
}

function ToolBtn({ onClick, icon, label }: { onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button onClick={onClick} className="inline-flex items-center gap-1.5 rounded-md border border-neutral-800 px-2.5 py-1.5 text-[12px] text-neutral-300 hover:bg-neutral-900 transition-colors">
      {icon} {label}
    </button>
  );
}

const s = "h-3.5 w-3.5";
function Search() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>; }
function Cube() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="m21 7.5-9-5.25L3 7.5m18 0-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25m0-9v9" /></svg>; }
function Chevron() { return <svg viewBox="0 0 24 24" className="h-3 w-3 text-neutral-500" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg>; }
function Pause() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25v13.5m-7.5-13.5v13.5" /></svg>; }
function Play() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 0 1 0 1.971l-11.54 6.347a1.125 1.125 0 0 1-1.667-.985V5.653Z" /></svg>; }
function Clear() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>; }
function Download() { return <svg viewBox="0 0 24 24" className={s} fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>; }
