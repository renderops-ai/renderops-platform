import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

// Server Component — reads the user's session from cookies.
// If no session, middleware should already have redirected, but we
// double-check here as a defence-in-depth measure.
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
      <aside className="fixed inset-y-0 left-0 w-64 border-r border-zinc-800 bg-surface">
        {/* Logo */}
        <div className="flex h-14 items-center px-6 border-b border-zinc-800">
          <span className="text-lg font-semibold tracking-tight text-primary">
            renderops
          </span>
        </div>

        {/* Nav */}
        <nav className="mt-4 space-y-1 px-3">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-secondary transition-colors hover:bg-elevated hover:text-primary"
          >
            Dashboard
          </Link>
          <Link
            href="/dashboard/keys"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-secondary transition-colors hover:bg-elevated hover:text-primary"
          >
            API Keys
          </Link>
          <Link
            href="/docs"
            className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-secondary transition-colors hover:bg-elevated hover:text-primary"
          >
            Docs
          </Link>
        </nav>

        {/* User info at bottom */}
        <div className="absolute bottom-0 left-0 right-0 border-t border-zinc-800 p-4">
          <p className="truncate text-xs text-tertiary">{user.email}</p>
        </div>
      </aside>

      {/* Main content — offset by sidebar width */}
      <main className="ml-64 flex-1 p-8">{children}</main>
    </div>
  );
}
