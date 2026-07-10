"use server";

import { asc, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { sandboxes, sandboxLogs, sandboxRuns } from "@/lib/db/schema";
import { getUser } from "@/lib/auth-session";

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

// ── Read (Drizzle, user-scoped) ──────────────────────────────────────────────

export async function getRuns(limit = 100): Promise<RunRow[]> {
  const user = await getUser();
  if (!user) return [];

  const rows = await db
    .select({
      id: sandboxRuns.id,
      sandbox_id: sandboxRuns.sandboxId,
      kind: sandboxRuns.kind,
      language: sandboxRuns.language,
      command: sandboxRuns.command,
      exit_code: sandboxRuns.exitCode,
      status: sandboxRuns.status,
      duration_ms: sandboxRuns.durationMs,
      started_at: sandboxRuns.startedAt,
    })
    .from(sandboxRuns)
    .where(eq(sandboxRuns.userId, user.id))
    .orderBy(desc(sandboxRuns.startedAt))
    .limit(limit);

  // Resolve sandbox names in one query (no FK-embed assumption).
  const sandboxIds = [...new Set(rows.map((r) => r.sandbox_id))];
  const nameById = new Map<string, string>();
  if (sandboxIds.length > 0) {
    const names = await db
      .select({ id: sandboxes.id, name: sandboxes.name })
      .from(sandboxes)
      .where(inArray(sandboxes.id, sandboxIds));
    for (const s of names) nameById.set(s.id, s.name ?? s.id);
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
  const user = await getUser();
  if (!user) return [];

  const data = await db
    .select({
      id: sandboxLogs.id,
      stream: sandboxLogs.stream,
      level: sandboxLogs.level,
      content: sandboxLogs.content,
      ts: sandboxLogs.ts,
    })
    .from(sandboxLogs)
    .where(eq(sandboxLogs.sandboxId, sandboxId))
    .orderBy(desc(sandboxLogs.ts))
    .limit(limit);

  return data
    .map((l) => ({ id: String(l.id), stream: l.stream ?? "stdout", level: l.level, content: l.content ?? "", ts: l.ts }))
    .reverse();
}

export async function getRunLogs(runId: string): Promise<RunLogLine[]> {
  const user = await getUser();
  if (!user) return [];

  const data = await db
    .select({
      id: sandboxLogs.id,
      stream: sandboxLogs.stream,
      level: sandboxLogs.level,
      content: sandboxLogs.content,
      ts: sandboxLogs.ts,
    })
    .from(sandboxLogs)
    .where(eq(sandboxLogs.runId, runId))
    .orderBy(asc(sandboxLogs.ts));

  return data.map((l) => ({
    id: String(l.id),
    stream: l.stream ?? "stdout",
    level: l.level,
    content: l.content ?? "",
    ts: l.ts,
  }));
}
