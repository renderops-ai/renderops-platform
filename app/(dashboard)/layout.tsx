import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/sign-in");
  }

  return (
    <div className="flex min-h-screen bg-base">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 w-56 border-r border-zinc-800 bg-surface flex flex-col">
        {/* Logo */}
        <div className="flex h-14 items-center px-5 border-b border-zinc-800 shrink-0">
          <span className="text-base font-semibold tracking-tight text-primary">
            renderops
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          <NavLink href="/dashboard">Dashboard</NavLink>
          <NavLink href="/dashboard/sandboxes">Sandboxes</NavLink>
          <NavLink href="/dashboard/usage">Usage</NavLink>

          <div className="pt-4 pb-1 px-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
              Integration
            </p>
          </div>
          <NavLink href="/dashboard/keys">API Keys</NavLink>

          <div className="pt-4 pb-1 px-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
              Billing
            </p>
          </div>
          <NavLink href="/dashboard/billing">Billing</NavLink>

          <div className="pt-4 pb-1 px-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
              Resources
            </p>
          </div>
          <NavLink href="/docs">Docs</NavLink>
        </nav>

        {/* User info at bottom */}
        <div className="shrink-0 border-t border-zinc-800 p-4">
          <p className="truncate text-xs text-tertiary">{user.email}</p>
        </div>
      </aside>

      {/* Main content */}
      <main className="ml-56 flex-1 p-8">{children}</main>
    </div>
  );
}

function NavLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium text-secondary transition-colors hover:bg-elevated hover:text-primary"
    >
      {children}
    </Link>
  );
}
