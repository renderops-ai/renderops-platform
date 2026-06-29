"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";
import { StatusBar } from "./StatusBar";

export function DashboardShell({
  email,
  tier,
  children,
}: {
  email: string;
  tier: string;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  // The docs route renders its own full-screen shell (sidebar + top bar), so
  // skip the standard dashboard chrome and let the page own the layout.
  if (pathname.startsWith("/dashboard/docs")) {
    return <>{children}</>;
  }

  return (
    <div className="font-ui min-h-screen bg-black text-white">
      <Sidebar email={email} tier={tier} collapsed={collapsed} />
      <div
        className={`flex h-screen flex-col transition-[margin] duration-200 ${
          collapsed ? "ml-0" : "ml-64"
        }`}
      >
        <TopBar onMenu={() => setCollapsed((c) => !c)} />
        <main className="flex-1 overflow-y-auto">{children}</main>
        <StatusBar />
      </div>
    </div>
  );
}
