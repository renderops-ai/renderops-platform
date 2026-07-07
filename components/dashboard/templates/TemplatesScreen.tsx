"use client";

import { useMemo, useState } from "react";

type TemplateStatus = "ready" | "building" | "deprecated";
type TemplateKind = "base" | "browser" | "gpu" | "custom";

type TemplateRow = {
  id: string;
  name: string;
  status: TemplateStatus;
  kind: TemplateKind;
  image: string;
  runtime: string;
  resources: string;
  size: string;
  updated: string;
};

const STATUS_COLOR: Record<TemplateStatus, string> = {
  ready: "#22C55E",
  building: "#EAB308",
  deprecated: "#737373",
};

const FILTERS = ["all", "base", "browser", "gpu", "custom"] as const;
type Filter = (typeof FILTERS)[number];

const TEMPLATES: TemplateRow[] = [
  {
    id: "tpl_python_312",
    name: "python-3.12",
    status: "ready",
    kind: "base",
    image: "renderops/python:3.12",
    runtime: "Python 3.12",
    resources: "1 vCPU / 2 GiB",
    size: "1.2 GiB",
    updated: "2h ago",
  },
  {
    id: "tpl_node_22",
    name: "node-22",
    status: "ready",
    kind: "base",
    image: "renderops/node:22",
    runtime: "Node.js 22",
    resources: "1 vCPU / 2 GiB",
    size: "980 MiB",
    updated: "5h ago",
  },
  {
    id: "tpl_browser_chromium",
    name: "browser-chromium",
    status: "ready",
    kind: "browser",
    image: "renderops/browser:chromium",
    runtime: "Chromium + Playwright",
    resources: "2 vCPU / 4 GiB",
    size: "2.8 GiB",
    updated: "1d ago",
  },
  {
    id: "tpl_code_interpreter",
    name: "code-interpreter",
    status: "ready",
    kind: "base",
    image: "renderops/code-interpreter:latest",
    runtime: "Python + Node",
    resources: "2 vCPU / 4 GiB",
    size: "2.1 GiB",
    updated: "2d ago",
  },
  {
    id: "tpl_gpu_a10g",
    name: "gpu-a10g",
    status: "building",
    kind: "gpu",
    image: "renderops/gpu:a10g",
    runtime: "CUDA 12.4",
    resources: "8 vCPU / 32 GiB",
    size: "9.6 GiB",
    updated: "18m ago",
  },
  {
    id: "tpl_agent_custom",
    name: "agent-custom",
    status: "ready",
    kind: "custom",
    image: "registry.renderops.ai/team/agent:prod",
    runtime: "Custom Dockerfile",
    resources: "4 vCPU / 8 GiB",
    size: "3.4 GiB",
    updated: "3d ago",
  },
  {
    id: "tpl_python_310",
    name: "python-3.10",
    status: "deprecated",
    kind: "base",
    image: "renderops/python:3.10",
    runtime: "Python 3.10",
    resources: "1 vCPU / 2 GiB",
    size: "1.1 GiB",
    updated: "21d ago",
  },
];

export function TemplatesScreen() {
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TEMPLATES.filter((template) => {
      const matchesFilter = filter === "all" || template.kind === filter;
      const matchesQuery =
        !q ||
        template.name.toLowerCase().includes(q) ||
        template.id.toLowerCase().includes(q) ||
        template.image.toLowerCase().includes(q) ||
        template.runtime.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

  return (
    <div className="px-10 py-8">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-[30px] font-semibold text-white" style={{ letterSpacing: "-0.75px" }}>
            Templates
          </h1>
          <p className="mt-1 text-[14px] text-neutral-400">
            Base images your sandboxes boot from, and where they can run.
          </p>
        </div>
        <div className="flex items-center gap-3 pt-1">
          <button className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-neutral-900">
            <DocsIcon /> Docs
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-black transition-colors hover:bg-neutral-200">
            <PlusIcon /> New template
          </button>
        </div>
      </div>

      <div className="mt-16 overflow-visible rounded-xl border border-neutral-800">
        <div className="flex items-center gap-3 border-b border-neutral-800 bg-black px-4 py-4">
          <div className="relative w-full max-w-[288px]">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500">
              <SearchIcon />
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search templates..."
              className="h-9 w-full rounded-lg border border-neutral-800 bg-black pl-9 pr-3 text-[13px] text-white outline-none placeholder:text-neutral-500 focus:border-neutral-700"
            />
          </div>
          <div className="flex items-center gap-4">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`rounded-full px-3 py-1.5 text-[12px] capitalize transition-colors ${
                  filter === f ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <span className="ml-auto text-[12px] text-neutral-500 tabular-nums">
            {filtered.length} of {TEMPLATES.length}
          </span>
        </div>

        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-900 bg-black text-left">
              {["Template", "Status", "Image", "Runtime", "Resources", "Size", "Updated"].map((h, i) => (
                <th
                  key={h}
                  className={`px-6 py-4 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-500 ${
                    i >= 5 ? "text-right" : ""
                  }`}
                >
                  {h}
                </th>
              ))}
              <th className="px-6 py-4" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((template) => (
              <tr key={template.id} className="border-b border-neutral-900 bg-black align-middle last:border-0 hover:bg-neutral-950/70">
                <td className="px-6 py-5">
                  <div className="text-[14px] font-semibold text-white">{template.name}</div>
                  <div className="font-mono text-[11px] text-neutral-500">{template.id}</div>
                </td>
                <td className="px-6 py-5">
                  <span className="inline-flex items-center gap-2 text-[13px] capitalize text-neutral-300">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: STATUS_COLOR[template.status] }} />
                    {template.status}
                  </span>
                </td>
                <td className="max-w-[230px] truncate px-6 py-5 font-mono text-[12px] text-neutral-400">
                  {template.image}
                </td>
                <td className="px-6 py-5 text-[13px] text-neutral-300">{template.runtime}</td>
                <td className="px-6 py-5 font-mono text-[12px] text-neutral-400">{template.resources}</td>
                <td className="px-6 py-5 text-right text-[13px] tabular-nums text-white">{template.size}</td>
                <td className="px-6 py-5 text-right text-[13px] text-neutral-500">{template.updated}</td>
                <td className="px-6 py-5 text-right">
                  <button className="inline-grid h-8 w-8 place-items-center rounded-md text-neutral-300 transition-colors hover:bg-neutral-900 hover:text-white" aria-label={`More actions for ${template.name}`}>
                    <MoreIcon />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="border-t border-neutral-900 bg-black px-6 py-16 text-center">
            <p className="text-[14px] text-neutral-300">No templates found</p>
            <p className="mt-1 text-[13px] text-neutral-500">Try a different search or filter.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function SearchIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" /></svg>;
}

function DocsIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>;
}

function PlusIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>;
}

function MoreIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="19" cy="12" r="1.7" /></svg>;
}
