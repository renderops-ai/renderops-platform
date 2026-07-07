"use client";

import { useEffect, useState } from "react";
import { CopyButton } from "./CopyButton";
import { IconBolt } from "./icons";
import { ON_THIS_PAGE } from "./docsData";
import { useDocsAgent } from "./agent/DocsAgentContext";

const QUICK_REF = `npm install @renderops/sdk
export RENDEROPS_API_KEY=rk_live_...`;

export function DocsRightRail({ scrollRootId }: { scrollRootId: string }) {
  const [activeId, setActiveId] = useState(ON_THIS_PAGE[0]?.id ?? "");
  const { openEmpty } = useDocsAgent();

  // Scroll-spy: highlight the section currently in view within the scroll container.
  useEffect(() => {
    const root = document.getElementById(scrollRootId);
    const sections = ON_THIS_PAGE.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null
    );
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { root, rootMargin: "0px 0px -70% 0px", threshold: 0 }
    );

    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [scrollRootId]);

  function go(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <aside className="w-[300px] shrink-0 border-l border-neutral-800 px-6 py-8">
      <div className="sticky top-0 space-y-7">
        {/* Ask agent */}
        <button
          onClick={openEmpty}
          className="w-full rounded-xl border border-neutral-800 bg-neutral-900/50 p-4 text-left transition-colors hover:border-neutral-700 hover:bg-neutral-900"
        >
          <div className="flex items-center gap-2">
            <span className="text-green-500">
              <IconBolt className="h-4 w-4" />
            </span>
            <span className="text-[13.5px] font-semibold text-white">Ask Renderops Agent</span>
          </div>
          <p className="mt-1.5 text-[12.5px] leading-[1.5] text-neutral-400">
            Get instant help with any question
          </p>
        </button>

        {/* Quick reference */}
        <div>
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-500">
              Quick reference
            </p>
            <CopyButton value={QUICK_REF} className="h-6 w-6" />
          </div>
          <div className="mt-3 rounded-lg border border-neutral-800 bg-neutral-950 px-3.5 py-3 font-mono text-[11.5px] leading-[1.8]">
            <div className="text-neutral-300">
              <span className="text-neutral-600">$ </span>npm install{" "}
              <span className="text-green-500">@renderops/sdk</span>
            </div>
            <div className="mt-1.5 text-neutral-300">
              <span className="text-neutral-600">$ </span>export
              <br />
              RENDEROPS_API_KEY=<span className="text-green-500">rk_live_...</span>
            </div>
          </div>
        </div>

        {/* Sandbox status — static representative value (no live status API today) */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-500">
            Sandbox status
          </p>
          <div className="mt-3 flex items-center justify-between rounded-lg border border-neutral-800 bg-neutral-950 px-3.5 py-3">
            <span className="flex items-center gap-2 text-[13px] font-medium text-white">
              <span
                className="h-2 w-2 rounded-full bg-green-500"
                style={{ boxShadow: "0 0 6px #22c55e" }}
              />
              Ready
            </span>
            <span className="flex items-center gap-1.5 text-[11.5px] text-neutral-500">
              <span>12ms</span>
              <span className="text-neutral-700">•</span>
              <span>us-east-1</span>
            </span>
          </div>
        </div>

        {/* On this page */}
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-500">
            On this page
          </p>
          <nav className="mt-3 space-y-1">
            {ON_THIS_PAGE.map((item) => {
              const active = item.id === activeId;
              return (
                <button
                  key={item.id}
                  onClick={() => go(item.id)}
                  className={`flex w-full items-center gap-2 text-left text-[12.5px] transition-colors ${
                    active ? "text-white" : "text-neutral-500 hover:text-neutral-300"
                  }`}
                >
                  <span
                    className={`h-1 w-1 shrink-0 rounded-full ${
                      active ? "bg-green-500" : "bg-transparent"
                    }`}
                  />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </aside>
  );
}
