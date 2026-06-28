"use client";

import { useState } from "react";
import { createKey, deleteKey } from "@/lib/actions/keys";
import type { ApiKeyRow } from "@/lib/actions/keys";

type ApiKey = ApiKeyRow;

// Relative time like "2 min ago" / "yesterday" / "12 days ago".
function relativeTime(iso: string | null): string {
  if (!iso) return "Never used";
  const then = new Date(iso).getTime();
  const s = Math.floor((Date.now() - then) / 1000);
  if (s < 60) return "Last used just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `Last used ${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Last used ${h}h ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return "Last used yesterday";
  if (d < 30) return `Last used ${d} days ago`;
  const mo = Math.floor(d / 30);
  return `Last used ${mo} mo ago`;
}

const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });

export function KeysClient({ initialKeys }: { initialKeys: ApiKey[] }) {
  const [keys, setKeys] = useState<ApiKey[]>(initialKeys);
  const [showCreate, setShowCreate] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<ApiKey | null>(null);

  return (
    <div className="px-10 py-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[30px] font-semibold text-white" style={{ letterSpacing: "-0.75px" }}>API Keys</h1>
          <p className="mt-1 text-[14px] text-neutral-400">Keys authenticate the SDK and CLI. Secrets are shown once at creation and never retrievable.</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-black hover:bg-neutral-200 transition-colors shrink-0"
        >
          <Plus /> Create API key
        </button>
      </div>

      {/* Key list */}
      <div className="mt-7 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
        {keys.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <span className="grid h-10 w-10 place-items-center rounded-lg border border-neutral-800 text-neutral-500"><KeyIcon /></span>
            <p className="mt-1 text-[14px] text-neutral-300">No API keys yet</p>
            <p className="text-[12px] text-neutral-500">Create a key to start calling the API from the SDK or CLI.</p>
          </div>
        ) : (
          keys.map((k) => (
            <div key={k.id} className="flex items-center gap-4 border-b border-neutral-800 px-5 py-4 last:border-0">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-neutral-800 bg-neutral-900 text-neutral-400"><KeyIcon /></span>
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-medium text-white">{k.name}</div>
                <div className="font-mono text-[12px] text-neutral-500">
                  {k.key_prefix} · Created {fmtDate(k.created_at)}
                </div>
              </div>
              <span className="text-[12px] text-neutral-400 whitespace-nowrap">{relativeTime(k.last_used_at)}</span>
              <button
                onClick={() => setPendingDelete(k)}
                className="rounded-md border border-neutral-700 px-3.5 py-1.5 text-[13px] text-white hover:border-red-500/50 hover:bg-red-500/10 hover:text-red-400 transition-colors"
              >
                Revoke
              </button>
            </div>
          ))
        )}
      </div>

      {/* Quick start */}
      <div className="mt-10">
        <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-500">Quick Start</p>
        <QuickStart />
      </div>

      {showCreate && (
        <CreateKeyModal
          onClose={() => setShowCreate(false)}
          onCreated={(row) => setKeys((p) => [row, ...p])}
        />
      )}
      {pendingDelete && (
        <RevokeModal
          apiKey={pendingDelete}
          onCancel={() => setPendingDelete(null)}
          onDeleted={() => {
            setKeys((p) => p.filter((k) => k.id !== pendingDelete.id));
            setPendingDelete(null);
          }}
        />
      )}
    </div>
  );
}

// ── Quick start code block ──
function QuickStart() {
  const code = `import { Renderops } from 'renderops/sdk'

const client = new Renderops({ apiKey: process.env.RENDEROPS_API_KEY })
const sbx = await client.sandboxes.create({ template: 'code-interpreter' })
const result = await sbx.run('print("hello")')`;
  const [copied, setCopied] = useState(false);

  return (
    <div className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
      <div className="flex items-center justify-between border-b border-neutral-800 px-5 py-2.5">
        <span className="text-[12px] text-neutral-400">JavaScript</span>
        <button
          onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); }}
          className="inline-flex items-center gap-1.5 text-[12px] text-neutral-400 hover:text-white transition-colors"
        >
          {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto px-5 py-4 font-mono text-[13px] leading-7">
        <code>
          <Ln><K>import</K><W> {"{ Renderops }"} </W><K>from</K> <S>{"'renderops/sdk'"}</S></Ln>
          <Ln>{" "}</Ln>
          <Ln><K>const</K><W> client = </W><K>new</K> <Fn>Renderops</Fn><W>({"{ apiKey: "}</W><W>process.env.RENDEROPS_API_KEY {"}"})</W></Ln>
          <Ln><K>const</K><W> sbx = </W><K>await</K><W> client.sandboxes.</W><Fn>create</Fn><W>({"{ template: "}</W><S>{"'code-interpreter'"}</S><W> {"}"})</W></Ln>
          <Ln><K>const</K><W> result = </W><K>await</K><W> sbx.</W><Fn>run</Fn><W>(</W><S>{"'print(\"hello\")'"}</S><W>)</W></Ln>
        </code>
      </pre>
    </div>
  );
}

const Ln = ({ children }: { children: React.ReactNode }) => <div>{children}</div>;
const K = ({ children }: { children: React.ReactNode }) => <span style={{ color: "#60A5FA" }}>{children}</span>;
const S = ({ children }: { children: React.ReactNode }) => <span style={{ color: "#4ADE80" }}>{children}</span>;
const Fn = ({ children }: { children: React.ReactNode }) => <span style={{ color: "#FBBF24" }}>{children}</span>;
const W = ({ children }: { children: React.ReactNode }) => <span style={{ color: "rgba(255,255,255,0.78)" }}>{children}</span>;

// ── Create modal (name → reveal once) ──
function CreateKeyModal({ onClose, onCreated }: { onClose: () => void; onCreated: (row: ApiKey) => void }) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleCreate() {
    if (!name.trim()) return;
    setLoading(true);
    setError(null);
    const result = await createKey(name);
    setLoading(false);
    if ("error" in result) { setError(result.error); return; }
    onCreated(result.row);
    setRevealed(result.key);
  }

  return (
    <Overlay onClose={revealed ? undefined : onClose}>
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-semibold text-white">{revealed ? "Key created" : "Create API key"}</h2>
        {!revealed && <button onClick={onClose} className="text-neutral-500 hover:text-white"><X /></button>}
      </div>

      {!revealed ? (
        <>
          <div className="mt-5 space-y-2">
            <label className="text-[12px] text-neutral-400">Key name</label>
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="e.g. production, local-dev"
              className="w-full rounded-lg border border-neutral-800 bg-black px-3 py-2 text-[14px] text-white placeholder:text-neutral-600 outline-none focus:border-neutral-600 transition-colors"
            />
            {error && <p className="text-[12px] text-red-400">{error}</p>}
          </div>
          <div className="mt-5 flex justify-end gap-3">
            <button onClick={onClose} className="rounded-lg border border-neutral-700 px-4 py-2 text-[13px] text-neutral-300 hover:bg-neutral-900 transition-colors">Cancel</button>
            <button onClick={handleCreate} disabled={!name.trim() || loading} className="rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-black hover:bg-neutral-200 disabled:opacity-40 transition-colors">
              {loading ? "Creating…" : "Create key"}
            </button>
          </div>
        </>
      ) : (
        <>
          <div className="mt-5 rounded-lg border border-neutral-800 bg-black px-4 py-3">
            <p className="text-[11px] text-neutral-500">Your new API key</p>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <span className="break-all font-mono text-[13px] text-white">{revealed}</span>
              <button onClick={() => { navigator.clipboard.writeText(revealed); setCopied(true); setTimeout(() => setCopied(false), 1500); }} className="shrink-0 text-neutral-400 hover:text-white">
                {copied ? <Check /> : <Copy />}
              </button>
            </div>
          </div>
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-yellow-500/20 bg-yellow-500/5 px-3 py-2.5">
            <span className="mt-0.5 text-yellow-500"><Warn /></span>
            <p className="text-[12px] text-yellow-500/90">Copy this key now — you won&apos;t be able to see it again.</p>
          </div>
          <div className="mt-5 flex justify-end">
            <button onClick={onClose} className="rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-black hover:bg-neutral-200 transition-colors">Done</button>
          </div>
        </>
      )}
    </Overlay>
  );
}

// ── Revoke confirm ──
function RevokeModal({ apiKey, onCancel, onDeleted }: { apiKey: ApiKey; onCancel: () => void; onDeleted: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setLoading(true);
    setError(null);
    const result = await deleteKey(apiKey.id);
    setLoading(false);
    if ("error" in result) { setError(result.error); return; }
    onDeleted();
  }

  return (
    <Overlay onClose={onCancel}>
      <h2 className="text-[16px] font-semibold text-white">Revoke API key</h2>
      <p className="mt-2 text-[14px] text-neutral-400">
        Revoke <span className="font-medium text-white">&quot;{apiKey.name}&quot;</span>? Any request using this key will stop working immediately. This can&apos;t be undone.
      </p>
      {error && <p className="mt-3 text-[12px] text-red-400">{error}</p>}
      <div className="mt-5 flex justify-end gap-3">
        <button onClick={onCancel} disabled={loading} className="rounded-lg border border-neutral-700 px-4 py-2 text-[13px] text-neutral-300 hover:bg-neutral-900 disabled:opacity-40 transition-colors">Cancel</button>
        <button onClick={confirm} disabled={loading} className="rounded-lg bg-red-600 px-4 py-2 text-[13px] font-semibold text-white hover:bg-red-500 disabled:opacity-40 transition-colors">
          {loading ? "Revoking…" : "Revoke key"}
        </button>
      </div>
    </Overlay>
  );
}

function Overlay({ children, onClose }: { children: React.ReactNode; onClose?: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl">{children}</div>
    </div>
  );
}

// ── icons ──
function Plus() { return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>; }
function KeyIcon() { return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 0 1 21.75 8.25Z" /></svg>; }
function Copy() { return <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" /></svg>; }
function Check() { return <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-green-500" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>; }
function X() { return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" /></svg>; }
function Warn() { return <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>; }
