"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { NAV_GROUPS } from "./nav";
import { NAV_ICONS, IconLogo, IconSignOut } from "./icons";

export function Sidebar({ email, tier, collapsed = false }: { email: string; tier: string; collapsed?: boolean }) {
  const pathname = usePathname();

  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-neutral-800 bg-black transition-transform duration-200 ${
        collapsed ? "-translate-x-full" : ""
      }`}
    >
      {/* Logo */}
      <div className="flex h-14 items-center gap-2.5 border-b border-neutral-800 px-5 shrink-0">
        <span className="text-green-500">
          <IconLogo className="h-5 w-5" />
        </span>
        <span className="text-[15px] font-semibold tracking-tight text-white">Renderops</span>
        <span className="ml-auto rounded bg-neutral-800 px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-neutral-400">
          prod
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group, gi) => (
          <div key={gi} className={gi > 0 ? "mt-6" : ""}>
            {group.label && (
              <p className="px-2 pb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-neutral-500">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = pathname === item.href || pathname.startsWith(item.href + "/");
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex h-9 items-center gap-3 rounded-md px-3 text-[13px] transition-colors ${
                      active
                        ? "bg-neutral-900 font-medium text-white"
                        : "text-neutral-400 hover:bg-neutral-900/60 hover:text-neutral-200"
                    }`}
                  >
                    <span className={active ? "text-white" : "text-neutral-500"}>
                      {NAV_ICONS[item.icon]}
                    </span>
                    <span className="flex-1">{item.label}</span>
                    {item.badge && (
                      <span className="text-[11px] tabular-nums text-neutral-500">{item.badge}</span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User footer */}
      <UserFooter email={email} tier={tier} />
    </aside>
  );
}

function UserFooter({ email, tier }: { email: string; tier: string }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const username = email ? email.split("@")[0] : "account";
  const initials = (username.slice(0, 2) || "??").toUpperCase();
  const planLabel = tier === "pro" ? "pro plan" : tier === "free" ? "free tier" : "pay-as-you-go";

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/sign-in");
  }

  return (
    <div className="relative border-t border-neutral-800 p-3 shrink-0">
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute bottom-16 left-3 right-3 z-50 rounded-lg border border-neutral-800 bg-neutral-900 p-1 shadow-xl">
            <button
              onClick={signOut}
              className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-[13px] text-neutral-300 hover:bg-neutral-800 hover:text-white transition-colors"
            >
              <IconSignOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </>
      )}
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 rounded-md p-1.5 hover:bg-neutral-900 transition-colors"
      >
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-neutral-800 text-[11px] font-semibold text-white">
          {initials}
        </span>
        <span className="min-w-0 flex-1 text-left">
          <span className="block truncate text-[13px] font-medium text-white">{username}</span>
          <span className="block truncate text-[11px] text-neutral-500">{planLabel}</span>
        </span>
      </button>
    </div>
  );
}
