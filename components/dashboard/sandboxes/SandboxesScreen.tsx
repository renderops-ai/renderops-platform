"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import {
  createSandbox,
  pauseSandbox,
  resumeSandbox,
  destroySandbox,
  type SandboxRow,
  type SandboxState,
  type SandboxSize,
} from "@/lib/actions/sandboxes";
import { SandboxActivityChart } from "./SandboxActivityChart";
import { LiveLogsPanel } from "./LiveLogsPanel";

const STATUS_COLOR: Record<SandboxState, string> = {
  running: "#22C55E",
  paused: "#EAB308",
  deleted: "#737373",
};

const FILTERS = ["all", "running", "paused"] as const;
type Filter = (typeof FILTERS)[number];
const CONCURRENT_LIMIT = 20;
const DELETE_HIDE_DELAY_MS = 7000;

function money(value: number) {
  if (value > 0 && value < 0.01) return `$${value.toFixed(4)}`;
  return `$${value.toFixed(2)}`;
}

function resourceLabel(s: SandboxRow) {
  if (!s.vcpus && !s.memoryMb && !s.diskGb) return "—";
  const parts: string[] = [];
  if (s.vcpus) parts.push(`${s.vcpus} vCPU`);
  if (s.memoryMb) parts.push(`${(s.memoryMb / 1024).toFixed(s.memoryMb % 1024 ? 1 : 0)} GB`);
  if (s.diskGb) parts.push(`${s.diskGb} GB disk`);
  return parts.join(" · ");
}

export function SandboxesScreen({ sandboxes, userId }: { sandboxes: SandboxRow[]; userId: string }) {
  const [tab, setTab] = useState<"monitoring" | "list">("monitoring");
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Optimistic layer over server data (backend is source of truth; DB is async).
  const [overrides, setOverrides] = useState<Record<string, SandboxState>>({});
  const [created, setCreated] = useState<SandboxRow[]>([]);
  const [hiddenIds, setHiddenIds] = useState<Record<string, true>>({});
  const [recentlyDeletedIds, setRecentlyDeletedIds] = useState<Record<string, true>>({});
  const [busyIds, setBusyIds] = useState<Record<string, true>>({});
  const [error, setError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const hideTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const serverIds = useMemo(() => new Set(sandboxes.map((s) => s.id)), [sandboxes]);

  // Live-sync: when the sandboxes table changes out-of-band (e.g. someone runs
  // the sandbox via the SDK), Supabase Realtime pushes the change and we do a
  // debounced refresh — no polling, so paused→running reflects automatically.
  useEffect(() => {
    if (!userId) return;
    const supabase = createClient();
    let timer: ReturnType<typeof setTimeout> | null = null;
    const channel = supabase
      .channel(`sandboxes_${userId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "sandboxes", filter: `user_id=eq.${userId}` },
        () => {
          if (timer) clearTimeout(timer);
          timer = setTimeout(() => router.refresh(), 300);
        }
      )
      .subscribe();
    return () => {
      if (timer) clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [userId, router]);

  // When fresh server data arrives, clear an override only once the server
  // confirms the same status, and drop optimistic rows the DB now has.
  useEffect(() => {
    setOverrides((prev) => {
      const next = { ...prev };
      for (const s of sandboxes) {
        if (next[s.id] && next[s.id] === s.status) delete next[s.id];
      }
      return next;
    });
    setCreated((prev) => prev.filter((c) => !serverIds.has(c.id)));
  }, [sandboxes, serverIds]);

  const rows = useMemo(() => {
    const base = [...created.filter((c) => !serverIds.has(c.id)), ...sandboxes];
    return base
      .filter((s) => !hiddenIds[s.id])
      .map((s) => (overrides[s.id] ? { ...s, status: overrides[s.id] } : s));
  }, [sandboxes, created, hiddenIds, overrides, serverIds]);

  useEffect(() => {
    return () => {
      Object.values(hideTimers.current).forEach(clearTimeout);
    };
  }, []);

  function hideDeletedRow(id: string) {
    if (hideTimers.current[id]) clearTimeout(hideTimers.current[id]);
    hideTimers.current[id] = setTimeout(() => {
      setHiddenIds((prev) => ({ ...prev, [id]: true }));
      setRecentlyDeletedIds((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      delete hideTimers.current[id];
    }, DELETE_HIDE_DELAY_MS);
  }

  function act(
    id: string,
    optimistic: SandboxState,
    fn: (id: string) => Promise<{ error: string } | { success: true }>,
    onSuccess?: () => void
  ) {
    setError(null);
    if (optimistic === "deleted") {
      setRecentlyDeletedIds((prev) => ({ ...prev, [id]: true }));
    }
    setOverrides((o) => ({ ...o, [id]: optimistic }));
    setBusyIds((b) => ({ ...b, [id]: true }));
    startTransition(async () => {
      const r = await fn(id);
      if ("error" in r) {
        setError(r.error);
        if (optimistic === "deleted") {
          setRecentlyDeletedIds((prev) => {
            const next = { ...prev };
            delete next[id];
            return next;
          });
        }
        setOverrides((o) => {
          const n = { ...o };
          delete n[id];
          return n;
        });
      } else {
        if (optimistic === "deleted") hideDeletedRow(id);
        onSuccess?.();
      }
      setBusyIds((b) => {
        const n = { ...b };
        delete n[id];
        return n;
      });
      if (optimistic !== "deleted") router.refresh();
    });
  }

  function onCreated(row: SandboxRow) {
    setCreated((c) => [row, ...c]);
    setModalOpen(false);
    startTransition(() => router.refresh());
  }

  return (
    <div className="px-10 py-8">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[30px] font-semibold text-white">Sandboxes</h1>
          <p className="mt-1 text-[14px] text-neutral-400">Track active environments, runtime, and cost at a glance.</p>
        </div>
        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={() => startTransition(() => router.refresh())}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-neutral-900"
          >
            <RefreshIcon spinning={isPending} /> Refresh
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-black transition-colors hover:bg-neutral-200"
          >
            <PlusIcon /> Create sandbox
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-5 flex items-center justify-between rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-[13px] text-red-300">
          <span>{error}</span>
          <button onClick={() => setError(null)} className="text-red-400 hover:text-red-200">✕</button>
        </div>
      )}

      <div className="mt-7 flex items-center gap-7 border-b border-neutral-800">
        <Tab active={tab === "monitoring"} onClick={() => setTab("monitoring")} icon={<BoltIcon />} label="Monitoring" />
        <Tab active={tab === "list"} onClick={() => setTab("list")} icon={<ListIcon />} label="List" />
      </div>

      {tab === "monitoring" ? (
        <Monitoring rows={rows} />
      ) : (
        <SandboxList rows={rows} recentlyDeletedIds={recentlyDeletedIds} busyIds={busyIds} onAct={act} pending={isPending} onCreate={() => setModalOpen(true)} />
      )}

      {modalOpen && <CreatePanel onClose={() => setModalOpen(false)} onCreated={onCreated} />}
    </div>
  );
}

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

function Monitoring({ rows }: { rows: SandboxRow[] }) {
  const running = rows.filter((s) => s.status === "running").length;
  const paused = rows.filter((s) => s.status === "paused").length;
  const totalCost = rows.reduce((sum, s) => sum + s.costUsd, 0);

  return (
    <>
      <div className="mt-7 grid grid-cols-4 gap-4">
        <StatCard label="Running" labelRight={<StatusDot status="running" />} value={running} sub={<span className="text-neutral-500">{paused} paused</span>} />
        <StatCard
          label="Concurrent"
          labelRight={<span className="text-[10px] font-bold uppercase tracking-wide text-neutral-500">Limit {CONCURRENT_LIMIT}</span>}
          value={<><span>{running}</span><span className="text-[20px] font-normal text-neutral-600"> / {CONCURRENT_LIMIT}</span></>}
          sub={<Progress value={(running / CONCURRENT_LIMIT) * 100} />}
        />
        <StatCard label="Avg CPU" value="—" sub={<span className="text-neutral-500">metrics coming soon</span>} />
        <StatCard label="Cost today" value={money(totalCost)} sub={<span className="text-neutral-500">estimated from runtime</span>} />
      </div>

      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-5">
            <h3 className="text-[14px] font-semibold text-white">Sandbox Activity</h3>
            <Legend color="#22C55E" label="running" />
            <Legend color="#F59E0B" label="paused" />
          </div>
        </div>
        <div className="mt-5">
          <SandboxActivityChart />
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-neutral-800">
        <div className="flex items-center justify-between border-b border-neutral-800 bg-neutral-950 px-5 py-3">
          <h3 className="text-[13px] font-semibold text-white">Currently running</h3>
          <span className="text-[12px] text-neutral-500">{running} active</span>
        </div>
        {running === 0 ? (
          <p className="bg-black px-5 py-8 text-center text-[13px] text-neutral-500">No running sandboxes.</p>
        ) : (
          <SandboxTable rows={rows.filter((s) => s.status === "running").slice(0, 5)} compact />
        )}
      </div>
    </>
  );
}

function SandboxList({
  rows,
  recentlyDeletedIds,
  busyIds,
  onAct,
  pending,
  onCreate,
}: {
  rows: SandboxRow[];
  recentlyDeletedIds: Record<string, true>;
  busyIds: Record<string, true>;
  onAct: (id: string, optimistic: SandboxState, fn: (id: string) => Promise<{ error: string } | { success: true }>, onSuccess?: () => void) => void;
  pending: boolean;
  onCreate: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<SandboxRow | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((s) => {
      const matchesFilter = filter === "all" || s.status === filter || recentlyDeletedIds[s.id];
      const matchesQuery = !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query, recentlyDeletedIds, rows]);

  return (
    <div className="mt-7">
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500"><SearchIcon /></span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name or id..."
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
        <span className="ml-auto text-[12px] text-neutral-500 tabular-nums">{filtered.length} of {rows.length}</span>
      </div>

      <div className="mt-5 overflow-visible rounded-xl border border-neutral-800">
        {rows.length === 0 ? (
          <div className="bg-black px-5 py-16 text-center">
            <p className="text-[14px] text-neutral-300">No sandboxes yet</p>
            <p className="mt-1 text-[13px] text-neutral-500">Create your first sandbox to get started.</p>
            <button onClick={onCreate} className="mt-4 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-black hover:bg-neutral-200 transition-colors">
              <PlusIcon /> Create sandbox
            </button>
          </div>
        ) : (
          <SandboxTable rows={filtered} onAct={onAct} pending={pending} busyIds={busyIds} onRowClick={setSelected} />
        )}
      </div>

      <LiveLogsPanel sandboxes={rows} />

      {selected && <SandboxDetailPanel sandbox={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function SandboxTable({
  rows,
  compact = false,
  onAct,
  pending = false,
  busyIds = {},
  onRowClick,
}: {
  rows: SandboxRow[];
  compact?: boolean;
  onAct?: (id: string, optimistic: SandboxState, fn: (id: string) => Promise<{ error: string } | { success: true }>, onSuccess?: () => void) => void;
  pending?: boolean;
  busyIds?: Record<string, true>;
  onRowClick?: (s: SandboxRow) => void;
}) {
  return (
    <table className="w-full">
      <thead>
        <tr className="border-b border-neutral-800 bg-neutral-950 text-left">
          {["Sandbox", "Status", "Tier", "Resources", "Runtime", "Cost"].map((h, i) => (
            <th key={h} className={`px-5 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-500 ${i >= 4 ? "text-right" : ""}`}>
              {h}
            </th>
          ))}
          {!compact && <th className="px-5 py-3" />}
        </tr>
      </thead>
      <tbody>
        {rows.map((s) => (
          <tr key={s.id} onClick={() => onRowClick?.(s)} className={`border-b border-neutral-900 bg-black align-middle last:border-0 hover:bg-neutral-950/70 ${onRowClick ? "cursor-pointer" : ""}`}>
            <td className="px-5 py-3.5">
              <div className="text-[14px] font-semibold text-white">{s.name}</div>
              <div className="font-mono text-[11px] text-neutral-500">{s.id}</div>
            </td>
            <td className="px-5 py-3.5">
              <span className="inline-flex items-center gap-2 text-[13px] capitalize text-neutral-300">
                <StatusDot status={s.status} />
                {s.status}
              </span>
            </td>
            <td className="px-5 py-3.5 text-[13px] capitalize text-neutral-300">{s.tier}</td>
            <td className="px-5 py-3.5 font-mono text-[12px] text-neutral-400">{resourceLabel(s)}</td>
            <td className="px-5 py-3.5 text-right text-[13px] tabular-nums text-white">
              <div>{s.runtimeLabel}</div>
              <div className="text-[11px] text-neutral-500">{s.lastActiveLabel}</div>
            </td>
            <td className="px-5 py-3.5 text-right">
              <div className="text-[13px] tabular-nums text-white">{money(s.costUsd)}</div>
              <div className="text-[11px] tabular-nums text-neutral-500">{money(s.rateUsdPerHour)}/hr</div>
            </td>
            {!compact && (
              <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                {onAct && <RowActions s={s} onAct={onAct} pending={pending} busy={!!busyIds[s.id]} />}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function RowActions({
  s,
  onAct,
  pending,
  busy,
}: {
  s: SandboxRow;
  onAct: (id: string, optimistic: SandboxState, fn: (id: string) => Promise<{ error: string } | { success: true }>, onSuccess?: () => void) => void;
  pending: boolean;
  busy: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const iconBtn = "inline-grid h-8 w-8 place-items-center rounded-md text-neutral-300 transition-colors hover:bg-neutral-900 hover:text-white disabled:opacity-40";

  function confirmDelete() {
    setConfirmOpen(false);
    setMenuOpen(false);
    onAct(s.id, "deleted", destroySandbox);
  }

  // While this row's action is in flight, show a spinner in place of the buttons.
  if (busy) {
    return (
      <div className="flex h-full items-center justify-end gap-1">
        <span className="inline-grid h-8 w-8 place-items-center text-neutral-400"><SpinnerIcon /></span>
      </div>
    );
  }

  return (
    <div className="relative flex h-full items-center justify-end gap-1">
      {s.status === "running" && (
        <button type="button" disabled={pending} onClick={() => onAct(s.id, "paused", pauseSandbox)} className={iconBtn} aria-label={`Pause ${s.name}`}>
          <PauseIcon />
        </button>
      )}
      {s.status === "paused" && (
        <button type="button" disabled={pending} onClick={() => onAct(s.id, "running", resumeSandbox)} className={iconBtn} aria-label={`Resume ${s.name}`}>
          <PlayIcon />
        </button>
      )}
      {s.status !== "deleted" && (
        <button
          type="button"
          disabled={pending}
          onClick={() => setMenuOpen((open) => !open)}
          aria-label={`More actions for ${s.name}`}
          className={iconBtn}
        >
          <MoreIcon />
        </button>
      )}
      {menuOpen && s.status !== "deleted" && (
        <div className="absolute right-0 top-9 z-20 w-36 overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950 py-1 text-left shadow-2xl shadow-black/40">
          <button
            type="button"
            disabled={pending}
            onClick={() => setConfirmOpen(true)}
            className="flex w-full items-center gap-2 px-3 py-2 text-left text-[12px] text-red-400 transition-colors hover:bg-red-500/10 disabled:opacity-40"
          >
            <TrashIcon />
            Delete
          </button>
        </div>
      )}
      {confirmOpen && (
        <DeleteConfirmModal
          name={s.name}
          pending={pending}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}

function DeleteConfirmModal({
  name,
  pending,
  onCancel,
  onConfirm,
}: {
  name: string;
  pending: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" onClick={onCancel}>
      <div className="w-full max-w-sm rounded-xl border border-neutral-800 bg-neutral-950 p-6 text-left" onClick={(e) => e.stopPropagation()}>
        <h2 className="text-[17px] font-semibold text-white">Delete sandbox?</h2>
        <p className="mt-2 text-[13px] leading-5 text-neutral-400">
          This action can't be redone. The VM for <span className="font-medium text-white">{name}</span> will be destroyed.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onCancel} className="rounded-lg border border-neutral-700 px-4 py-2 text-[13px] font-medium text-neutral-200 transition-colors hover:bg-neutral-900">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            disabled={pending}
            className="rounded-lg bg-red-500 px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-red-400 disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Sandbox sizes (must match backend exactly) ─────────────────────────────────
const SIZES: { size: SandboxSize; label: string; desc: string; vcpus: number; memoryMb: number; diskGb: number }[] = [
  { size: "nano",   label: "Nano",   desc: "Lightweight tasks, scripts, quick experiments", vcpus: 1, memoryMb: 256,  diskGb: 10 },
  { size: "small",  label: "Small",  desc: "General purpose — default warm snapshot",       vcpus: 2, memoryMb: 512,  diskGb: 10 },
  { size: "medium", label: "Medium", desc: "Data processing, larger dependency trees",       vcpus: 2, memoryMb: 1024, diskGb: 20 },
];


function secsLabel(s: number): string {
  if (s <= 0) return "";
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return m % 60 === 0 ? `${h}h` : `${h}h ${m % 60}m`;
}

function validateLifecycle(idle: string, max: string): string | null {
  const i = Number(idle);
  const m = Number(max);
  if (idle && (isNaN(i) || i < 0)) return "Idle timeout must be a positive number";
  if (max && (isNaN(m) || m < 0)) return "Max lifetime must be a positive number";
  if (idle && max && i > 0 && m > 0 && i >= m) return "Idle timeout must be less than max lifetime";
  return null;
}

function CreatePanel({ onClose, onCreated }: { onClose: () => void; onCreated: (row: SandboxRow) => void }) {
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState("");
  const [size, setSize] = useState<SandboxSize>("small");
  const [internet, setInternet] = useState(true);
  const [idleTimeout, setIdleTimeout] = useState("600");
  const [maxLifetime, setMaxLifetime] = useState("3600");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Trigger slide-in on mount
  useEffect(() => { requestAnimationFrame(() => setVisible(true)); }, []);

  const lifecycleError = validateLifecycle(idleTimeout, maxLifetime);

  async function submit() {
    const lcErr = validateLifecycle(idleTimeout, maxLifetime);
    if (lcErr) { setErr(lcErr); return; }
    setBusy(true);
    setErr(null);
    const chosen = SIZES.find((s) => s.size === size)!;
    const res = await createSandbox({
      name: name.trim() || undefined,
      size,
      internet,
      idleTimeoutS: Number(idleTimeout) > 0 ? Number(idleTimeout) : undefined,
      maxLifetimeS: Number(maxLifetime) > 0 ? Number(maxLifetime) : undefined,
    });
    setBusy(false);
    if ("error" in res) { setErr(res.error); return; }
    onCreated({
      id: res.id,
      name: name.trim() || res.id,
      status: "running",
      tier: size,
      vcpus: chosen.vcpus,
      memoryMb: chosen.memoryMb,
      diskGb: chosen.diskGb,
      createdAt: new Date().toISOString(),
      lastUsedAt: new Date().toISOString(),
      expiresAt: null,
      runtimeLabel: "0m",
      runtimeMinutes: 0,
      lastActiveLabel: "now",
      costUsd: 0,
      rateUsdPerHour: 0,
    });
  }

  const idleSecs = Number(idleTimeout);
  const maxSecs = Number(maxLifetime);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />

      {/* Slide-over panel */}
      <div
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-[440px] flex-col border-l border-neutral-800 bg-neutral-950 shadow-2xl transition-transform duration-300 ease-out ${visible ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-neutral-800 px-6">
          <h2 className="text-[16px] font-semibold text-white">Create Sandbox</h2>
          <button onClick={onClose} className="grid h-7 w-7 place-items-center rounded-md text-neutral-400 hover:bg-neutral-800 hover:text-white transition-colors">
            <XIcon />
          </button>
        </div>

        {/* Body — scrollable */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-7">

          {/* Name */}
          <div>
            <PanelLabel>Name <span className="ml-1 font-normal normal-case tracking-normal text-neutral-600">— optional</span></PanelLabel>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value.replace(/[^a-z0-9-]/g, ""))}
              onKeyDown={(e) => e.key === "Enter" && !busy && submit()}
              placeholder="my-sandbox"
              className="mt-2 h-10 w-full rounded-lg border border-neutral-800 bg-black px-3 text-[14px] text-white placeholder:text-neutral-600 focus:border-neutral-700 focus:outline-none transition-colors"
            />
            <p className="mt-1.5 text-[11.5px] text-neutral-600">Lowercase, numbers, hyphens. If blank, a unique ID is used.</p>
          </div>

          {/* Resources */}
          <div>
            <PanelLabel>Size</PanelLabel>
            <div className="mt-2 overflow-hidden rounded-xl border border-neutral-800">
              {SIZES.map((s, i) => {
                const selected = size === s.size;
                return (
                  <button
                    key={s.size}
                    onClick={() => setSize(s.size)}
                    className={`flex w-full items-start gap-4 px-4 py-3.5 text-left transition-colors ${
                      i > 0 ? "border-t border-neutral-800" : ""
                    } ${selected ? "bg-neutral-900" : "bg-black hover:bg-neutral-950"}`}
                  >
                    {/* Radio dot */}
                    <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                      selected ? "border-green-500 bg-green-500" : "border-neutral-700 bg-transparent"
                    }`}>
                      {selected && <span className="h-1.5 w-1.5 rounded-full bg-black" />}
                    </span>

                    {/* Label + desc */}
                    <div className="min-w-0 flex-1">
                      <p className={`text-[13.5px] font-medium ${selected ? "text-white" : "text-neutral-300"}`}>
                        {s.label}
                      </p>
                      <p className="mt-0.5 text-[11.5px] text-neutral-500">{s.desc}</p>
                    </div>

                    {/* Specs */}
                    <div className="shrink-0 text-right">
                      <p className="text-[12px] tabular-nums text-neutral-400">{s.vcpus} vCPU · {s.memoryMb >= 1024 ? `${s.memoryMb / 1024} GB` : `${s.memoryMb} MB`} RAM</p>
                      <p className="mt-0.5 text-[11.5px] tabular-nums text-neutral-600">{s.diskGb} GB disk</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Network */}
          <div>
            <PanelLabel>Network</PanelLabel>
            <div className="mt-2 flex items-center justify-between rounded-lg border border-neutral-800 bg-black px-4 py-3">
              <div>
                <p className="text-[13px] font-medium text-white">Internet access</p>
                <p className="text-[11.5px] text-neutral-500">Allow outbound internet from the sandbox</p>
              </div>
              <button
                onClick={() => setInternet((v) => !v)}
                className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${internet ? "bg-emerald-500" : "bg-neutral-700"}`}
              >
                <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${internet ? "translate-x-[22px]" : "translate-x-0.5"}`} />
              </button>
            </div>
          </div>

          {/* Lifecycle */}
          <div>
            <PanelLabel>Lifecycle</PanelLabel>
            <div className="mt-2 space-y-2">
              <LifecycleInput
                label="Idle timeout"
                hint="Pause after N seconds of inactivity"
                value={idleTimeout}
                onChange={setIdleTimeout}
                derived={idleSecs > 0 ? secsLabel(idleSecs) : undefined}
                error={!!(idleTimeout && maxLifetime && idleSecs > 0 && maxSecs > 0 && idleSecs >= maxSecs)}
              />
              <LifecycleInput
                label="Max lifetime"
                hint="Hard stop — sandbox destroyed after this"
                value={maxLifetime}
                onChange={setMaxLifetime}
                derived={maxSecs > 0 ? secsLabel(maxSecs) : undefined}
                error={false}
              />
            </div>
            {lifecycleError && (
              <p className="mt-2 text-[12px] text-red-400">{lifecycleError}</p>
            )}
          </div>

          {err && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-[12.5px] text-red-400">
              {err}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="shrink-0 border-t border-neutral-800 px-6 py-4 flex justify-end gap-3">
          <button onClick={onClose} className="rounded-lg border border-neutral-700 px-4 py-2 text-[13px] font-medium text-neutral-200 hover:bg-neutral-900 transition-colors">
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={busy || !!lifecycleError}
            className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2 text-[13px] font-semibold text-black hover:bg-neutral-200 disabled:opacity-60 transition-colors"
          >
            {busy ? <><SpinnerIcon /> Creating…</> : "Create Sandbox"}
          </button>
        </div>
      </div>
    </>
  );
}

// ── Sandbox detail panel (read-only) ──────────────────────────────────────────
function SandboxDetailPanel({ sandbox: s, onClose }: { sandbox: SandboxRow; onClose: () => void }) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { requestAnimationFrame(() => setVisible(true)); }, []);

  const memLabel = s.memoryMb
    ? s.memoryMb >= 1024 ? `${s.memoryMb / 1024} GB` : `${s.memoryMb} MB`
    : null;

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/50 transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />
      <div
        className={`fixed inset-y-0 right-0 z-50 flex w-full max-w-[420px] flex-col border-l border-neutral-800 bg-black shadow-2xl transition-transform duration-300 ease-out ${visible ? "translate-x-0" : "translate-x-full"}`}
      >
        {/* Header */}
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-neutral-800 px-6">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: STATUS_COLOR[s.status] }} />
            <h2 className="text-[15px] font-semibold text-white truncate">{s.name || s.id}</h2>
          </div>
          <button onClick={onClose} className="grid h-7 w-7 place-items-center rounded-md text-neutral-500 hover:text-white transition-colors">
            <XIcon />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto">

          {/* Identity */}
          <DetailBlock label="Identity">
            <DetailRow label="ID"     value={<span className="font-mono text-[11.5px] text-neutral-300">{s.id}</span>} />
            <DetailRow label="Name"   value={s.name || <span className="text-neutral-600">—</span>} />
            <DetailRow label="Status" value={
              <span className="inline-flex items-center gap-1.5 capitalize">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_COLOR[s.status] }} />
                {s.status}
              </span>
            } />
            <DetailRow label="Tier" value={<span className="capitalize">{s.tier || "—"}</span>} />
          </DetailBlock>

          {/* Resources */}
          <DetailBlock label="Resources">
            <div className="flex flex-wrap gap-2 px-6 pb-5">
              {s.vcpus   ? <ResourcePill icon="cpu"  label={`${s.vcpus} vCPU`} /> : null}
              {memLabel  ? <ResourcePill icon="mem"  label={memLabel} /> : null}
              {s.diskGb  ? <ResourcePill icon="disk" label={`${s.diskGb} GB`} /> : null}
              {!s.vcpus && !s.memoryMb && !s.diskGb && <span className="text-[13px] text-neutral-600">—</span>}
            </div>
          </DetailBlock>

          {/* Runtime */}
          <DetailBlock label="Runtime">
            <DetailRow label="Uptime"      value={s.runtimeLabel} />
            <DetailRow label="Last active" value={s.lastActiveLabel} />
            <DetailRow label="Created"     value={new Date(s.createdAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })} />
            {s.expiresAt && (
              <DetailRow label="Expires"   value={new Date(s.expiresAt).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })} />
            )}
          </DetailBlock>

          {/* Cost */}
          <DetailBlock label="Cost">
            <DetailRow label="This session" value={money(s.costUsd)} />
            <DetailRow label="Rate"         value={`${money(s.rateUsdPerHour)}/hr`} />
          </DetailBlock>

        </div>
      </div>
    </>
  );
}

function DetailBlock({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-neutral-800 py-5">
      <p className="px-6 pb-3 text-[10.5px] font-bold uppercase tracking-[0.12em] text-neutral-600">{label}</p>
      {children}
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-6 px-6 py-2">
      <span className="text-[13px] text-neutral-500 shrink-0">{label}</span>
      <span className="text-[13px] text-neutral-200 text-right">{value}</span>
    </div>
  );
}

function ResourcePill({ icon, label }: { icon: "cpu" | "mem" | "disk"; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-neutral-800 bg-neutral-900 px-2.5 py-1.5 text-[12px] font-medium text-neutral-300">
      {icon === "cpu"  && <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-neutral-500" fill="none" stroke="currentColor" strokeWidth="1.3"><rect x="4" y="4" width="8" height="8" rx="1"/><path d="M6 1v3M10 1v3M6 12v3M10 12v3M1 6h3M1 10h3M12 6h3M12 10h3"/></svg>}
      {icon === "mem"  && <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-neutral-500" fill="none" stroke="currentColor" strokeWidth="1.3"><rect x="1" y="4" width="14" height="8" rx="1"/><path d="M4 4V2M8 4V2M12 4V2M4 12v2M8 12v2M12 12v2"/></svg>}
      {icon === "disk" && <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 text-neutral-500" fill="none" stroke="currentColor" strokeWidth="1.3"><ellipse cx="8" cy="5" rx="6" ry="2.5"/><path d="M2 5v6c0 1.38 2.69 2.5 6 2.5S14 12.38 14 11V5"/></svg>}
      {label}
    </span>
  );
}

function PanelLabel({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-neutral-500">{children}</p>;
}


function LifecycleInput({ label, hint, value, onChange, derived, error }: {
  label: string; hint: string; value: string; onChange: (v: string) => void; derived?: string; error: boolean;
}) {
  return (
    <div className={`rounded-lg border bg-black px-4 py-3 transition-colors ${error ? "border-red-500/40" : "border-neutral-800"}`}>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-white">{label}</p>
          <p className="text-[11.5px] text-neutral-500">{hint}</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {derived && <span className="text-[11.5px] text-neutral-500">{derived}</span>}
          <div className={`flex h-8 w-[90px] items-center rounded-lg border bg-neutral-900 transition-colors ${error ? "border-red-500/40" : "border-neutral-700"}`}>
            <input
              value={value}
              onChange={(e) => onChange(e.target.value.replace(/[^0-9]/g, ""))}
              inputMode="numeric"
              className="h-full w-full bg-transparent px-2.5 text-right text-[13px] font-medium tabular-nums text-white focus:outline-none"
            />
            <span className="pr-2 text-[11px] text-neutral-500">s</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function XIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>;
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

function Progress({ value }: { value: number }) {
  return (
    <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-neutral-800">
      <div className="h-full rounded-full bg-white" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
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

function StatusDot({ status }: { status: SandboxState }) {
  return <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_COLOR[status] }} />;
}

function RefreshIcon({ spinning }: { spinning?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992V4.356M3 12a9 9 0 0 1 15.51-6.15l2.51 2.42M3.985 14.652h-4.992M21 12a9 9 0 0 1-15.51 6.15l-2.51-2.42" transform="translate(0.5 0)" />
    </svg>
  );
}
function PlusIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>;
}
function SpinnerIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" d="M12 3a9 9 0 1 0 9 9" /></svg>;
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
function PlayIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 5.75v12.5L18 12 6.75 5.75Z" /></svg>;
}
function PauseIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 5.75v12.5M15.75 5.75v12.5" /></svg>;
}
function MoreIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="19" cy="12" r="1.7" /></svg>;
}
function TrashIcon() {
  return <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.7"><path strokeLinecap="round" strokeLinejoin="round" d="M4.75 7h14.5M9.25 7V5.5c0-.7.55-1.25 1.25-1.25h3c.7 0 1.25.55 1.25 1.25V7m-8.5 0 .75 12.25c.05.85.6 1.25 1.4 1.25h7.2c.8 0 1.35-.4 1.4-1.25L17.75 7M10 10.75v5.5M14 10.75v5.5" /></svg>;
}
