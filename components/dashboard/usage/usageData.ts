// Display metadata for the Usage page (colors/labels). Data itself comes from
// the server action `getUsageMetrics` (usage_meters × tier_rates).

import type { UsageResource } from "@/lib/actions/usageMeters";

export const RESOURCE_META: { key: UsageResource; label: string; color: string }[] = [
  { key: "cpu", label: "CPU", color: "#A855F7" },
  { key: "ram", label: "RAM", color: "#3B82F6" },
  { key: "disk", label: "Disk", color: "#F59E0B" },
];

// Monthly stacked bars (CPU / Disk / RAM) — distinct palette per the design.
export const MONTHLY_SERIES: { key: "cpu" | "disk" | "ram"; label: string; color: string }[] = [
  { key: "cpu", label: "CPU", color: "#3B82F6" },
  { key: "disk", label: "Disk", color: "#A855F7" },
  { key: "ram", label: "RAM", color: "#22C55E" },
];
