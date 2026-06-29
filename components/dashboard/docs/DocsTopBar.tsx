"use client";

import { useTheme } from "@/components/dashboard/ThemeProvider";
import { IconMenu, IconSun, IconMoon, IconBell } from "@/components/dashboard/icons";
import { IconCopy, IconMail, IconExternal } from "./icons";

export function DocsTopBar({
  onMenu,
  onCopySnippet,
}: {
  onMenu: () => void;
  onCopySnippet: () => void;
}) {
  const { theme, setTheme } = useTheme();
  const isLight = theme === "light";

  return (
    <header className="flex h-14 shrink-0 items-center border-b border-neutral-800 bg-black px-5">
      <button
        onClick={onMenu}
        aria-label="Toggle sidebar"
        className="-ml-1 grid h-8 w-8 place-items-center rounded-md text-neutral-400 hover:bg-neutral-900 hover:text-white transition-colors"
      >
        <IconMenu className="h-5 w-5" />
      </button>
      <span className="ml-2 text-[14px] font-medium text-white">Documentation</span>

      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={onCopySnippet}
          className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-1.5 text-[13px] font-medium text-neutral-200 hover:bg-neutral-900 transition-colors"
        >
          <IconCopy className="h-4 w-4" /> Copy snippet
        </button>
        <button className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-3 py-1.5 text-[13px] font-medium text-neutral-200 hover:bg-neutral-900 transition-colors">
          <IconMail className="h-4 w-4" /> Report issue
        </button>
        <button className="inline-flex items-center gap-2 rounded-lg border border-green-500/40 bg-green-500/10 px-3 py-1.5 text-[13px] font-medium text-green-400 hover:bg-green-500/20 transition-colors">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500" style={{ boxShadow: "0 0 6px #22c55e" }} />
          Open Playground
          <IconExternal className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => setTheme(isLight ? "dark" : "light")}
          aria-label="Toggle theme"
          className="grid h-8 w-8 place-items-center rounded-md text-neutral-400 hover:bg-neutral-900 hover:text-white transition-colors"
        >
          {isLight ? <IconMoon className="h-4 w-4" /> : <IconSun className="h-4 w-4" />}
        </button>
        <button
          aria-label="Notifications"
          className="grid h-8 w-8 place-items-center rounded-md text-neutral-400 hover:bg-neutral-900 hover:text-white transition-colors"
        >
          <IconBell className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
