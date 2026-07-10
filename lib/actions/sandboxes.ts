"use server";

import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/lib/db";
import { sandboxes as sandboxesTable, tierConfigs } from "@/lib/db/schema";
import { getSession } from "@/lib/auth-session";

// ── Types ───────────────────────────────────────────────────────────────────

// The backend writes free-text state; keep UI labels user-facing.
export type SandboxState = "running" | "paused" | "deleted";

export type SandboxRow = {
  id: string;
  name: string;
  status: SandboxState;
  tier: string;
  vcpus: number;
  memoryMb: number;
  diskGb: number;
  createdAt: string;
  lastUsedAt: string | null;
  expiresAt: string | null;
  // Derived (not stored):
  runtimeLabel: string;
  runtimeMinutes: number;
  lastActiveLabel: string;
  costUsd: number;
  rateUsdPerHour: number;
};

export type SandboxResources = { vcpus: number; memoryMb: number; diskGb: number };
export type SandboxSize = "nano" | "small" | "medium";
export type CreateSandboxInput = {
  name?: string;
  size?: SandboxSize;
  internet?: boolean;
  idleTimeoutS?: number;
  maxLifetimeS?: number;
};
export type CreateSandboxResult =
  | { error: string }
  | { id: string; state: string };
export type ActionResult = { error: string } | { success: true; state?: string };

// active → running · paused → paused · destroyed → deleted
function mapState(dbState: string | null): SandboxState {
  if (dbState === "active") return "running";
  if (dbState === "paused") return "paused";
  return "deleted"; // destroyed / unknown
}

function runtime(createdAt: string, status: SandboxState, endAt: string | null) {
  const start = new Date(createdAt).getTime();
  const end = status === "running" ? Date.now() : new Date(endAt ?? createdAt).getTime();
  const minutes = Math.max(0, Math.round((end - start) / 60000));
  const h = Math.floor(minutes / 60);
  const d = Math.floor(h / 24);
  let label: string;
  if (d > 0) label = `${d}d ${h % 24}h`;
  else if (h > 0) label = `${h}h ${minutes % 60}m`;
  else label = `${minutes}m`;
  return { minutes, label };
}

function relative(iso: string | null): string {
  if (!iso) return "—";
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

type SandboxDbRow = {
  id: string;
  name: string | null;
  state: string | null;
  tier: string | null;
  vcpus: number | null;
  memory_mb: number | null;
  disk_gb: number | null;
  created_at: string;
  last_used_at: string | null;
  paused_at: string | null;
  expires_at: string | null;
};

// ── Read (Drizzle, user-scoped) ──────────────────────────────────────────────

export async function getSandboxes(): Promise<SandboxRow[]> {
  const session = await getSession();
  const user = session?.user;
  if (!user) return [];

  const [rows, tierConfigRows] = await Promise.all([
    db
      .select({
        id: sandboxesTable.id,
        name: sandboxesTable.name,
        state: sandboxesTable.state,
        tier: sandboxesTable.tier,
        vcpus: sandboxesTable.vcpus,
        memory_mb: sandboxesTable.memoryMb,
        disk_gb: sandboxesTable.diskGb,
        created_at: sandboxesTable.createdAt,
        last_used_at: sandboxesTable.lastUsedAt,
        paused_at: sandboxesTable.pausedAt,
        expires_at: sandboxesTable.expiresAt,
      })
      .from(sandboxesTable)
      .where(and(eq(sandboxesTable.userId, user.id), ne(sandboxesTable.state, "destroyed")))
      .orderBy(desc(sandboxesTable.createdAt)),
    db.select({ name: tierConfigs.name, rate_usd_per_sec: tierConfigs.rateUsdPerSec }).from(tierConfigs),
  ]);

  const rateByTier = new Map<string, number>();
  for (const tc of tierConfigRows) {
    rateByTier.set(tc.name, Number(tc.rate_usd_per_sec) || 0);
  }

  return (rows as SandboxDbRow[]).map((r) => {
    const status = mapState(r.state);
    const rt = runtime(r.created_at, status, r.paused_at ?? r.expires_at);
    const ratePerSec = rateByTier.get(r.tier ?? "") ?? 0;
    return {
      id: r.id,
      name: r.name ?? r.id,
      status,
      tier: r.tier ?? "—",
      vcpus: r.vcpus ?? 0,
      memoryMb: r.memory_mb ?? 0,
      diskGb: r.disk_gb ?? 0,
      createdAt: r.created_at,
      lastUsedAt: r.last_used_at,
      expiresAt: r.expires_at,
      runtimeLabel: rt.label,
      runtimeMinutes: rt.minutes,
      lastActiveLabel: relative(r.last_used_at),
      costUsd: +(ratePerSec * rt.minutes * 60).toFixed(4),
      rateUsdPerHour: +(ratePerSec * 3600).toFixed(4),
    };
  });
}

// ── Control (Go backend, Authorization: Bearer <session token>) ───────────────

// Attaches the current user's Better Auth session token and calls the backend.
// NOTE: the backend must now validate Better Auth session tokens instead of
// Supabase JWTs.
async function backendCall(
  path: string,
  init: RequestInit
): Promise<{ ok: boolean; status: number; data: unknown; error?: string }> {
  const base = process.env.API_BASE_URL;
  if (!base) return { ok: false, status: 0, data: null, error: "API base URL not configured" };

  const session = await getSession();
  if (!session) return { ok: false, status: 401, data: null, error: "Unauthorized" };

  const url = `${base}${path}`;
  try {
    const res = await fetch(url, {
      ...init,
      headers: {
        Authorization: `Bearer ${session.session.token}`,
        "Content-Type": "application/json",
        ...(init.headers ?? {}),
      },
      cache: "no-store",
    });

    const text = await res.text();
    const data = text ? safeJson(text) : null;
    if (!res.ok) {
      // Identify who actually responded: our Go app tags `x-request-id`,
      // Cloudflare tags `cf-ray`. This distinguishes "backend forbade it" from
      // "an edge/proxy blocked it before reaching the backend".
      const reqId = res.headers.get("x-request-id");
      const cfRay = res.headers.get("cf-ray");
      const source = reqId ? "backend" : cfRay ? "edge/cloudflare" : "unknown";
      console.error("[backendCall] non-OK", {
        url, status: res.status, source, reqId, cfRay,
        server: res.headers.get("server"), body: text.slice(0, 300),
      });

      let msg = `Request failed (${res.status})`;
      if (data && typeof data === "object" && "error" in data) {
        msg = String((data as Record<string, unknown>).error);
      } else if (text.trim()) {
        msg = text.trim().slice(0, 200);
      }
      return { ok: false, status: res.status, data, error: `${msg} [${res.status} · ${source}${reqId ? ` · req ${reqId}` : ""}]` };
    }
    return { ok: true, status: res.status, data };
  } catch (err) {
    console.error("[backendCall] fetch threw", { url, err: err instanceof Error ? err.message : err });
    return { ok: false, status: 0, data: null, error: err instanceof Error ? `Network error: ${err.message}` : "Network error" };
  }
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export async function createSandbox(input: CreateSandboxInput): Promise<CreateSandboxResult> {
  const name = input.name?.trim();

  const body: Record<string, unknown> = {};
  if (name) body.name = name;
  if (input.size) body.size = input.size;
  if (input.internet !== undefined) body.network = { internet: input.internet };
  if (input.idleTimeoutS && input.idleTimeoutS > 0) body.idle_timeout_s = input.idleTimeoutS;
  if (input.maxLifetimeS && input.maxLifetimeS > 0) body.max_lifetime_s = input.maxLifetimeS;

  const res = await backendCall("/session", { method: "POST", body: JSON.stringify(body) });
  if (!res.ok) return { error: res.error ?? "Failed to create sandbox" };

  // { session: { session_id, state } } — session_id is the sandboxes.id.
  const session = (res.data as { session?: { session_id?: string; state?: string } })?.session;
  if (!session?.session_id) return { error: "Backend did not return a session id" };
  return { id: session.session_id, state: session.state ?? "active" };
}

export async function pauseSandbox(id: string): Promise<ActionResult> {
  const res = await backendCall(`/session/${id}/pause`, { method: "POST" });
  if (!res.ok) return { error: res.error ?? "Failed to pause" };
  return { success: true, state: "paused" };
}

export async function resumeSandbox(id: string): Promise<ActionResult> {
  const res = await backendCall(`/session/${id}/resume`, { method: "POST" });
  if (!res.ok) return { error: res.error ?? "Failed to resume" };
  return { success: true, state: "active" };
}

export async function destroySandbox(id: string): Promise<ActionResult> {
  const res = await backendCall(`/session/${id}`, { method: "DELETE" });
  if (!res.ok) return { error: res.error ?? "Failed to destroy" };
  return { success: true, state: "destroyed" };
}
