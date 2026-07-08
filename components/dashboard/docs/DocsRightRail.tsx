"use client";

import { useEffect, useState } from "react";
import { ON_THIS_PAGE } from "./docsData";

export function DocsRightRail({ scrollRootId }: { scrollRootId: string }) {
  const [activeId, setActiveId] = useState(ON_THIS_PAGE[0]?.id ?? "");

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
        {/* On this page */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-neutral-500">
            On this page
          </p>
          <nav className="mt-4 space-y-1.5">
            {ON_THIS_PAGE.map((item) => {
              const active = item.id === activeId;
              return (
                <button
                  key={item.id}
                  onClick={() => go(item.id)}
                  className={`flex w-full items-center gap-2.5 py-0.5 text-left text-[13.5px] transition-colors ${
                    active ? "text-white" : "text-neutral-500 hover:text-neutral-300"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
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
