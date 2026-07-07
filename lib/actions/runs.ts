"use server";

import { createClient } from "@/lib/supabase/server";

// ── Types ───────────────────────────────────────────────────────────────────

export type RunStatus = "ok" | "error" | "timeout";
export type RunKind = "run" | "exec";

export type RunRow = {
  id: string; // = run_id
  sandboxId: string;
  sandboxName: string;
  kind: string;
  language: string | null;
  command: string;
  exitCode: number | null;
  status: string;
  durationMs: number | null;
  startedAt: string;
};

export type RunLogLine = {
  id: string;
  stream: string; // stdout | stderr | system
  level: string | null; // info | success | warn | error
  content: string;
  ts: string;
};

type RunDbRow = {
  id: string;
  sandbox_id: string;
  kind: string | null;
  language: string | null;
  command: string | null;
  exit_code: number | null;
  status: string | null;
  duration_ms: number | null;
  started_at: string;
};

// ── Read (Supabase, RLS-scoped) ──────────────────────────────────────────────

export async function getRuns(limit = 100): Promise<RunRow[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data: runs } = await supabase
    .from("sandbox_runs")
    .select("id, sandbox_id, kind, language, command, exit_code, status, duration_ms, started_at")
    .eq("user_id", user.id)
    .order("started_at", { ascending: false })
    .limit(limit);

  const rows = (runs as RunDbRow[] | null) ?? [];

  // Resolve sandbox names in one query (no FK-embed assumption).
  const sandboxIds = [...new Set(rows.map((r) => r.sandbox_id))];
  const nameById = new Map<string, string>();
  if (sandboxIds.length > 0) {
    const { data: sandboxes } = await supabase
      .from("sandboxes")
      .select("id, name")
      .in("id", sandboxIds);
    for (const s of sandboxes ?? []) nameById.set(s.id as string, (s.name as string) ?? (s.id as string));
  }

  return rows.map((r) => ({
    id: r.id,
    sandboxId: r.sandbox_id,
    sandboxName: nameById.get(r.sandbox_id) ?? r.sandbox_id,
    kind: r.kind ?? "run",
    language: r.language,
    command: r.command ?? "",
    exitCode: r.exit_code,
    status: r.status ?? "ok",
    durationMs: r.duration_ms,
    startedAt: r.started_at,
  }));
}

// Recent logs across ALL runs for one sandbox (for the live-tail panel).
export async function getSandboxLogs(sandboxId: string, limit = 200): Promise<RunLogLine[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("sandbox_logs")
    .select("id, stream, level, content, ts")
    .eq("sandbox_id", sandboxId)
    .order("ts", { ascending: false })
    .limit(limit);

  return ((data as { id: string; stream: string | null; level: string | null; content: string | null; ts: string }[] | null) ?? [])
    .map((l) => ({ id: l.id, stream: l.stream ?? "stdout", level: l.level, content: l.content ?? "", ts: l.ts }))
    .reverse();
}

export async function getRunLogs(runId: string): Promise<RunLogLine[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("sandbox_logs")
    .select("id, stream, level, content, ts")
    .eq("run_id", runId)
    .order("ts", { ascending: true });

  return ((data as { id: string; stream: string | null; level: string | null; content: string | null; ts: string }[] | null) ?? []).map((l) => ({
    id: l.id,
    stream: l.stream ?? "stdout",
    level: l.level,
    content: l.content ?? "",
    ts: l.ts,
  }));
}
