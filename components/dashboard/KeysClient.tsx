"use client";

import { useState } from "react";
import { createKey, deleteKey } from "@/lib/actions/keys";
import type { ApiKeyRow } from "@/lib/actions/keys";

// ── Types ──────────────────────────────────────────────────────────────────────

type ApiKey = ApiKeyRow;

// ── Main client component ──────────────────────────────────────────────────────

export function KeysClient({ initialKeys }: { initialKeys: ApiKey[] }) {
  const [keys, setKeys] = useState<ApiKey[]>(initialKeys);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<ApiKey | null>(null);
  const [newKeyValue, setNewKeyValue] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-primary">API Keys</h1>
          <p className="mt-1 text-sm text-secondary">
            Keys authenticate your requests to the renderops API.
          </p>
        </div>
        <button
          onClick={() => { setNewKeyValue(null); setShowCreateModal(true); }}
          className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-text transition-colors hover:bg-accent-hover"
        >
          Create Key
        </button>
      </div>

      {/* One-time reveal callout */}
      <div className="flex items-start gap-3 rounded-lg border border-zinc-700 bg-elevated px-4 py-3">
        <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0 text-warning" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
        </svg>
        <p className="text-xs text-secondary leading-relaxed">
          API keys are shown <span className="text-primary font-medium">only once</span> at creation. Copy and store them in a secure location — you won't be able to see the full key again.
        </p>
      </div>

      {/* Keys table */}
      <div className="rounded-lg border border-zinc-800 bg-surface overflow-hidden">
        <div className="grid grid-cols-[2fr_2fr_1fr_1fr_auto] gap-4 border-b border-zinc-800 px-6 py-3">
          {["Name", "Key", "Created", "Last Used", ""].map((col, i) => (
            <span key={i} className="text-xs font-semibold uppercase tracking-wide text-tertiary">
              {col}
            </span>
          ))}
        </div>

        {keys.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <svg viewBox="0 0 24 24" className="h-8 w-8 text-zinc-700" fill="none" stroke="currentColor" strokeWidth="1">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 0 1 21.75 8.25Z" />
            </svg>
            <p className="text-sm text-secondary">No API keys yet.</p>
            <p className="text-xs text-tertiary">Create a key to start making sandbox requests.</p>
            <button
              onClick={() => { setNewKeyValue(null); setShowCreateModal(true); }}
              className="mt-2 rounded-md border border-zinc-700 px-4 py-2 text-xs font-medium text-secondary transition-colors hover:bg-elevated hover:text-primary"
            >
              Create your first key
            </button>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/60">
            {keys.map((key) => (
              <KeyRow
                key={key.id}
                apiKey={key}
                onDeleteRequest={(k) => setPendingDelete(k)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Create Key Modal */}
      {showCreateModal && (
        <CreateKeyModal
          onClose={() => setShowCreateModal(false)}
          onCreated={(row, fullKey) => {
            setKeys((prev) => [row, ...prev]);
            setNewKeyValue(fullKey);
          }}
          newKeyValue={newKeyValue}
        />
      )}

      {/* Delete Confirm Modal */}
      {pendingDelete && (
        <DeleteConfirmModal
          apiKey={pendingDelete}
          onCancel={() => setPendingDelete(null)}
          onDeleted={() => {
            setKeys((prev) => prev.filter((k) => k.id !== pendingDelete.id));
            setPendingDelete(null);
          }}
        />
      )}
    </div>
  );
}

// ── Key row ────────────────────────────────────────────────────────────────────

function KeyRow({
  apiKey,
  onDeleteRequest,
}: {
  apiKey: ApiKey;
  onDeleteRequest: (key: ApiKey) => void;
}) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(apiKey.key_prefix);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const createdAt = new Date(apiKey.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const lastUsed = apiKey.last_used_at
    ? new Date(apiKey.last_used_at).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="grid grid-cols-[2fr_2fr_1fr_1fr_auto] gap-4 px-6 py-4 items-center hover:bg-elevated/40 transition-colors">
      <span className="text-sm text-primary font-medium truncate">{apiKey.name}</span>
      <div className="flex items-center gap-2">
        <span className="font-mono text-xs text-secondary truncate">{apiKey.key_prefix}</span>
        <button onClick={copy} className="shrink-0 text-zinc-600 hover:text-secondary transition-colors" title="Copy prefix">
          {copied ? (
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-success" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
            </svg>
          )}
        </button>
      </div>
      <span className="font-mono text-xs text-tertiary">{createdAt}</span>
      <span className="font-mono text-xs text-tertiary">{lastUsed ?? "Never"}</span>
      <button
        onClick={() => onDeleteRequest(apiKey)}
        className="rounded-md border border-zinc-800 px-3 py-1 text-xs font-medium text-zinc-500 transition-colors hover:border-error/40 hover:text-error"
      >
        Delete
      </button>
    </div>
  );
}

// ── Delete Confirm Modal ───────────────────────────────────────────────────────

function DeleteConfirmModal({
  apiKey,
  onCancel,
  onDeleted,
}: {
  apiKey: ApiKey;
  onCancel: () => void;
  onDeleted: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setLoading(true);
    setError(null);
    const result = await deleteKey(apiKey.id);
    setLoading(false);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    onDeleted();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={onCancel} />
      <div className="relative z-10 w-full max-w-sm rounded-xl border border-zinc-800 bg-surface p-6 shadow-2xl space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-primary">Delete API Key</h2>
          <p className="text-sm text-secondary">
            Are you sure you want to delete{" "}
            <span className="font-medium text-primary">"{apiKey.name}"</span>?
          </p>
          <p className="text-xs text-tertiary pt-1">
            Any requests using this key will stop working immediately. This cannot be undone.
          </p>
        </div>

        {error && (
          <p className="text-xs text-error">{error}</p>
        )}

        <div className="flex justify-end gap-3 pt-1">
          <button
            onClick={onCancel}
            disabled={loading}
            className="rounded-md border border-zinc-700 px-4 py-2 text-sm font-medium text-secondary transition-colors hover:bg-elevated hover:text-primary disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className="rounded-md bg-error px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-500 disabled:opacity-40"
          >
            {loading ? "Deleting..." : "Delete Key"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Create Key Modal ───────────────────────────────────────────────────────────

function CreateKeyModal({
  onClose,
  onCreated,
  newKeyValue,
}: {
  onClose: () => void;
  onCreated: (row: ApiKey, fullKey: string) => void;
  newKeyValue: string | null;
}) {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleCreate() {
    if (!name.trim()) return;
    setLoading(true);
    setError(null);
    const result = await createKey(name);
    setLoading(false);
    if ("error" in result) {
      setError(result.error);
      return;
    }
    onCreated(result.row, result.key);
    setCreated(true);
  }

  function copyKey() {
    if (!newKeyValue) return;
    navigator.clipboard.writeText(newKeyValue);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/60" onClick={!created ? onClose : undefined} />
      <div className="relative z-10 w-full max-w-md rounded-xl border border-zinc-800 bg-surface p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-primary">
            {created ? "Key Created" : "Create API Key"}
          </h2>
          {!created && (
            <button onClick={onClose} className="text-zinc-600 hover:text-secondary transition-colors">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          )}
        </div>

        {!created ? (
          <>
            <div className="space-y-2">
              <label className="text-xs font-medium text-secondary">Key Name</label>
              <input
                autoFocus
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                placeholder="e.g. production, local-dev"
                className="w-full rounded-md border border-zinc-700 bg-elevated px-3 py-2 text-sm text-primary placeholder:text-zinc-600 outline-none focus:border-accent transition-colors"
              />
              {error && <p className="text-xs text-error">{error}</p>}
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className="rounded-md border border-zinc-700 px-4 py-2 text-sm font-medium text-secondary transition-colors hover:bg-elevated hover:text-primary"
              >
                Cancel
              </button>
              <button
                onClick={handleCreate}
                disabled={!name.trim() || loading}
                className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-text transition-colors hover:bg-accent-hover disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? "Creating..." : "Create"}
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="rounded-md border border-zinc-700 bg-elevated px-4 py-3 space-y-2">
              <p className="text-xs text-tertiary">Your new API key</p>
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-primary break-all">{newKeyValue}</span>
                <button onClick={copyKey} className="shrink-0 text-zinc-500 hover:text-primary transition-colors">
                  {copied ? (
                    <svg viewBox="0 0 24 24" className="h-4 w-4 text-success" fill="none" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-md border border-warning/20 bg-warning/5 px-3 py-2.5">
              <svg viewBox="0 0 24 24" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
              </svg>
              <p className="text-xs text-warning/80">
                Copy this key now. You won't be able to see it again.
              </p>
            </div>
            <div className="flex justify-end">
              <button
                onClick={onClose}
                className="rounded-md bg-accent px-4 py-2 text-sm font-medium text-accent-text transition-colors hover:bg-accent-hover"
              >
                Done
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
