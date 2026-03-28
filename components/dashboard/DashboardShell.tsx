"use client";

import { useState } from "react";
import { Sidebar } from "./Sidebar";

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

  return (
    <div className="flex min-h-screen bg-base">
      <Sidebar
        email={email}
        tier={tier}
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
      />
      <main
        className={`flex-1 p-8 transition-all duration-200 ${
          collapsed ? "ml-14" : "ml-56"
        }`}
      >
        {children}
      </main>
    </div>
  );
}
