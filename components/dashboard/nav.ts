// Shared navigation config for the dashboard shell.
// Sidebar renders these; TopBar derives the page title from the active route.

export type IconKey =
  | "sandboxes"
  | "templates"
  | "logs"
  | "keys"
  | "usage"
  | "billing"
  | "limits"
  | "docs"
  | "feedback"
  | "support";

export type NavItem = { href: string; label: string; icon: IconKey; badge?: string };
export type NavGroup = { label: string | null; items: NavItem[] };

export const NAV_GROUPS: NavGroup[] = [
  {
    label: null,
    items: [
      { href: "/dashboard/sandboxes", label: "Sandboxes", icon: "sandboxes", badge: "4" },
      { href: "/dashboard/templates", label: "Templates", icon: "templates" },
      { href: "/playground", label: "Playground", icon: "feedback" },
      { href: "/dashboard/logs", label: "Logs", icon: "logs" },
    ],
  },
  {
    label: "Account",
    items: [
      { href: "/dashboard/keys", label: "API Keys", icon: "keys" },
      { href: "/dashboard/usage", label: "Usage", icon: "usage" },
      { href: "/dashboard/billing", label: "Billing", icon: "billing" },
      { href: "/dashboard/limits", label: "Limits", icon: "limits" },
    ],
  },
  {
    label: "Resources",
    items: [
      { href: "/dashboard/docs", label: "Documentation", icon: "docs" },
      { href: "/dashboard/feedback", label: "Feedback", icon: "feedback" },
      { href: "/dashboard/support", label: "Support", icon: "support" },
    ],
  },
];

// The top-bar title mirrors the active nav item's label.
export function pageTitle(pathname: string): string {
  for (const g of NAV_GROUPS) {
    for (const it of g.items) {
      if (pathname === it.href || pathname.startsWith(it.href + "/")) return it.label;
    }
  }
  return "Sandboxes";
}
