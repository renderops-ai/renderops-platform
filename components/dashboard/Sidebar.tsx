"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useTheme, type Theme } from "./ThemeProvider";
import { createClient } from "@/lib/supabase/client";

// ── Icons ──────────────────────────────────────────────────────────────────────

function IconDashboard() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z" />
    </svg>
  );
}

function IconSandboxes() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 2.25-3 2.25m4.5 0h3m-9 8.25h13.5A2.25 2.25 0 0 0 21 18V6a2.25 2.25 0 0 0-2.25-2.25H5.25A2.25 2.25 0 0 0 3 6v12a2.25 2.25 0 0 0 2.25 2.25Z" />
    </svg>
  );
}

function IconUsage() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
    </svg>
  );
}

function IconKeys() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 0 1 3 3m3 0a6 6 0 0 1-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 0 1 21.75 8.25Z" />
    </svg>
  );
}

function IconBilling() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" />
    </svg>
  );
}

function IconDocs() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" />
    </svg>
  );
}

function IconCollapse() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="3" y="3" width="18" height="18" rx="2" strokeLinecap="round" strokeLinejoin="round" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 3v18" />
    </svg>
  );
}

// ── Nav config ─────────────────────────────────────────────────────────────────

const navItems = [
  { href: "/dashboard",            label: "Dashboard", icon: <IconDashboard /> },
  { href: "/dashboard/sandboxes",  label: "Sandboxes", icon: <IconSandboxes /> },
  { href: "/dashboard/usage",      label: "Usage",     icon: <IconUsage /> },
];

const integrationItems = [
  { href: "/dashboard/keys",    label: "API Keys", icon: <IconKeys /> },
];

const billingItems = [
  { href: "/dashboard/billing", label: "Billing",  icon: <IconBilling /> },
];

const resourceItems = [
  { href: "/docs", label: "Docs", icon: <IconDocs /> },
];

// ── Sidebar ────────────────────────────────────────────────────────────────────

export function Sidebar({
  email,
  tier,
  collapsed,
  onToggle,
}: {
  email: string;
  tier: string;
  collapsed: boolean;
  onToggle: () => void;
}) {
  const pathname = usePathname();
  const initials = email ? email[0].toUpperCase() : "?";
  const username = email ? email.split("@")[0] : "";

  return (
    <aside
      className={`fixed inset-y-0 left-0 border-r border-zinc-800 bg-surface flex flex-col transition-all duration-200 ${
        collapsed ? "w-14" : "w-56"
      }`}
    >
      {/* Logo + collapse button */}
      <div className={`flex h-14 items-center border-b border-zinc-800 shrink-0 ${collapsed ? "justify-center px-0" : "justify-between px-5"}`}>
        {!collapsed && (
          <span className="text-base font-semibold tracking-tight text-primary">renderops</span>
        )}
        <button
          onClick={onToggle}
          className="flex items-center justify-center h-7 w-7 rounded-md text-zinc-500 hover:bg-elevated hover:text-primary transition-colors"
        >
          <IconCollapse />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 space-y-0.5 px-2">
        <NavSection items={navItems} collapsed={collapsed} pathname={pathname} />

        <SectionLabel label="Integration" collapsed={collapsed} />
        <NavSection items={integrationItems} collapsed={collapsed} pathname={pathname} />

        <SectionLabel label="Billing" collapsed={collapsed} />
        <NavSection items={billingItems} collapsed={collapsed} pathname={pathname} />

        <SectionLabel label="Resources" collapsed={collapsed} />
        <NavSection items={resourceItems} collapsed={collapsed} pathname={pathname} />
      </nav>

      {/* Theme switcher + Profile */}
      <div className="shrink-0 border-t border-zinc-800 p-3 space-y-2">
        <ThemeSwitcher collapsed={collapsed} />
        <ProfileMenu email={email} tier={tier} username={username} initials={initials} collapsed={collapsed} />
      </div>
    </aside>
  );
}

// ── Nav section ────────────────────────────────────────────────────────────────

function NavSection({
  items,
  collapsed,
  pathname,
}: {
  items: { href: string; label: string; icon: React.ReactNode }[];
  collapsed: boolean;
  pathname: string;
}) {
  return (
    <>
      {items.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            title={collapsed ? item.label : undefined}
            className={`flex items-center gap-2.5 rounded-md px-2 py-2 text-sm font-medium transition-colors ${
              isActive
                ? "bg-elevated text-primary"
                : "text-secondary hover:bg-elevated hover:text-primary"
            } ${collapsed ? "justify-center" : ""}`}
          >
            <span className={isActive ? "text-accent" : ""}>{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </Link>
        );
      })}
    </>
  );
}

// ── Theme switcher ─────────────────────────────────────────────────────────────

const themes: { id: Theme; label: string; icon: React.ReactNode }[] = [
  {
    id: "dark",
    label: "Dark",
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
      </svg>
    ),
  },
  {
    id: "light",
    label: "Light",
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-4.773-4.227-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0Z" />
      </svg>
    ),
  },
  {
    id: "default",
    label: "System",
    icon: (
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0H3" />
      </svg>
    ),
  },
];

function ThemeSwitcher({ collapsed }: { collapsed: boolean }) {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const current = themes.find((t) => t.id === theme) ?? themes[0];

  if (collapsed) {
    return (
      <div className="relative flex justify-center">
        <button
          onClick={() => setOpen((o) => !o)}
          title="Theme"
          className="flex h-8 w-8 items-center justify-center rounded-md text-secondary hover:bg-elevated hover:text-primary transition-colors"
        >
          {current.icon}
        </button>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <div className="absolute bottom-10 left-10 z-50 rounded-lg border border-zinc-800 bg-surface p-2 shadow-xl space-y-1 w-36">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => { setTheme(t.id); setOpen(false); }}
                  className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                    theme === t.id ? "bg-elevated text-primary" : "text-secondary hover:bg-elevated"
                  }`}
                >
                  {t.icon}
                  {t.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-xs text-secondary hover:bg-elevated hover:text-primary transition-colors"
      >
        {current.icon}
        <span className="flex-1 text-left">{current.label}</span>
        <svg viewBox="0 0 24 24" className="h-3 w-3 text-zinc-600" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
        </svg>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute bottom-9 left-0 right-0 z-50 rounded-lg border border-zinc-800 bg-surface p-1.5 shadow-xl space-y-0.5">
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => { setTheme(t.id); setOpen(false); }}
                className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                  theme === t.id ? "bg-elevated text-primary" : "text-secondary hover:bg-elevated"
                }`}
              >
                {t.icon}
                {t.label}
                {theme === t.id && (
                  <svg viewBox="0 0 24 24" className="ml-auto h-3 w-3 text-accent" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ── Section label ──────────────────────────────────────────────────────────────

function SectionLabel({ label, collapsed }: { label: string; collapsed: boolean }) {
  if (collapsed) return <div className="my-1 border-t border-zinc-800/60" />;
  return (
    <div className="px-2 pb-1 pt-4">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600">{label}</p>
    </div>
  );
}

// ── Profile menu ───────────────────────────────────────────────────────────────

function ProfileMenu({
  email,
  tier,
  username,
  initials,
  collapsed,
}: {
  email: string;
  tier: string;
  username: string;
  initials: string;
  collapsed: boolean;
}) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/sign-in");
  }

  const tierLabel = tier === "pro" ? "Pro" : "Free";
  const tierColor = tier === "pro" ? "text-accent" : "text-zinc-500";

  if (collapsed) {
    return (
      <div className="relative flex justify-center">
        <button
          onClick={() => setOpen((o) => !o)}
          title={email}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-elevated text-xs font-semibold text-primary hover:ring-2 hover:ring-zinc-700 transition-all"
        >
          {initials}
        </button>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <div className="absolute bottom-10 left-10 z-50 w-52 rounded-lg border border-zinc-800 bg-surface p-3 shadow-xl space-y-3">
              <div className="space-y-0.5">
                <p className="text-xs font-medium text-primary truncate">{username}</p>
                <p className="text-[10px] text-tertiary truncate">{email}</p>
                <span className={`text-[10px] font-semibold uppercase tracking-wide ${tierColor}`}>{tierLabel} plan</span>
              </div>
              <div className="border-t border-zinc-800 pt-2">
                <button
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-secondary hover:bg-elevated hover:text-error transition-colors"
                >
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
                  </svg>
                  Sign out
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 rounded-md px-2 py-2 hover:bg-elevated transition-colors"
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-elevated text-xs font-semibold text-primary">
          {initials}
        </div>
        <div className="min-w-0 flex-1 text-left">
          <p className="truncate text-xs font-medium text-primary">{username}</p>
          <p className="truncate text-[10px] text-tertiary">{email}</p>
        </div>
        <svg viewBox="0 0 24 24" className="h-3 w-3 shrink-0 text-zinc-600" fill="none" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" />
        </svg>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute bottom-14 left-0 right-0 z-50 rounded-lg border border-zinc-800 bg-surface p-3 shadow-xl space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-elevated text-sm font-semibold text-primary">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-primary truncate">{username}</p>
                <p className="text-[10px] text-tertiary truncate">{email}</p>
              </div>
            </div>
            <div className="flex items-center justify-between rounded-md bg-elevated px-3 py-2">
              <span className="text-xs text-secondary">Plan</span>
              <span className={`text-xs font-semibold ${tierColor}`}>{tierLabel}</span>
            </div>
            <div className="border-t border-zinc-800 pt-1">
              <button
                onClick={handleSignOut}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs text-secondary hover:bg-elevated hover:text-error transition-colors"
              >
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6a2.25 2.25 0 0 0-2.25 2.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75" />
                </svg>
                Sign out
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
