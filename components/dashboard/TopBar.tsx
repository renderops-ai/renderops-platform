"use client";

import { usePathname } from "next/navigation";
import { pageTitle } from "./nav";
import { useTheme } from "./ThemeProvider";
import { IconMenu, IconSun, IconMoon, IconBell } from "./icons";

export function TopBar({ onMenu }: { onMenu: () => void }) {
  const pathname = usePathname();
  const title = pageTitle(pathname);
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
      <span className="ml-2 text-[14px] font-medium text-white">{title}</span>

      <div className="ml-auto flex items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 rounded-full border border-neutral-800 px-2.5 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-green-500" style={{ boxShadow: "0 0 6px #22c55e" }} />
          <span className="text-[11px] font-medium tracking-wide text-green-500">LIVE</span>
        </span>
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
