// Static mock data for the Usage page (Figma node 654:6750).
// The backend does not track resource-level breakdown (CPU/GPU/Disk/Network),
// per-sandbox names, or multi-month history, so these values are illustrative
// and match the Figma design — consistent with the mocked Sandboxes screen.

export type UsageRange = "24H" | "7D" | "30D";
export type ResourceKey = "cpu" | "memory" | "gpu" | "storage" | "network";

export const RESOURCE_META: { key: ResourceKey; label: string; color: string }[] = [
  { key: "cpu", label: "CPU", color: "#A855F7" },
  { key: "memory", label: "Memory", color: "#3B82F6" },
  { key: "gpu", label: "GPU", color: "#22C55E" },
  { key: "storage", label: "Storage", color: "#EAB308" },
  { key: "network", label: "Network", color: "#737373" },
];

// Top "Resource Usage" stat cards.
export const RESOURCE_STATS: { label: string; value: string; unit?: string }[] = [
  { label: "Total Cost", value: "$0.07" },
  { label: "Sandboxes", value: "2" },
  { label: "CPU", value: "57.9", unit: "m" },
  { label: "RAM", value: "3,471.0", unit: "GB-s" },
  { label: "Disk", value: "33.9", unit: "GB-h" },
];

// Resource breakdown bar / legend.
export const BREAKDOWN: { key: ResourceKey; pct: number }[] = [
  { key: "cpu", pct: 46 },
  { key: "memory", pct: 25 },
  { key: "gpu", pct: 17 },
  { key: "storage", pct: 7 },
  { key: "network", pct: 5 },
];

export type TrendPoint = {
  label: string;
  cpu: number;
  memory: number;
  gpu: number;
  storage: number;
  network: number;
};

// Usage trend series (percent of capacity) per range.
export const TREND: Record<UsageRange, TrendPoint[]> = {
  "30D": [
    { label: "May 26", cpu: 30, memory: 31, gpu: 16, storage: 28, network: 9 },
    { label: "May 28", cpu: 47, memory: 41, gpu: 18, storage: 30, network: 10 },
    { label: "May 30", cpu: 35, memory: 44, gpu: 22, storage: 31, network: 8 },
    { label: "Jun 2", cpu: 41, memory: 56, gpu: 19, storage: 33, network: 11 },
    { label: "Jun 4", cpu: 38, memory: 73, gpu: 24, storage: 30, network: 9 },
    { label: "Jun 6", cpu: 49, memory: 62, gpu: 21, storage: 38, network: 12 },
    { label: "Jun 8", cpu: 67, memory: 85, gpu: 26, storage: 35, network: 10 },
    { label: "Jun 10", cpu: 58, memory: 70, gpu: 30, storage: 40, network: 13 },
    { label: "Jun 12", cpu: 52, memory: 66, gpu: 25, storage: 39, network: 11 },
    { label: "Jun 14", cpu: 61, memory: 64, gpu: 28, storage: 41, network: 12 },
    { label: "Jun 18", cpu: 70, memory: 75, gpu: 24, storage: 38, network: 10 },
    { label: "Jun 20", cpu: 64, memory: 68, gpu: 22, storage: 40, network: 14 },
    { label: "Jun 22", cpu: 45, memory: 50, gpu: 31, storage: 36, network: 11 },
    { label: "Jun 24", cpu: 33, memory: 41, gpu: 20, storage: 30, network: 9 },
    { label: "Jun 26", cpu: 40, memory: 38, gpu: 24, storage: 34, network: 12 },
  ],
  "7D": [
    { label: "Jun 5", cpu: 49, memory: 62, gpu: 21, storage: 38, network: 12 },
    { label: "Jun 6", cpu: 55, memory: 70, gpu: 24, storage: 36, network: 10 },
    { label: "Jun 7", cpu: 60, memory: 78, gpu: 26, storage: 35, network: 11 },
    { label: "Jun 8", cpu: 67, memory: 85, gpu: 28, storage: 41, network: 13 },
    { label: "Jun 9", cpu: 58, memory: 72, gpu: 30, storage: 39, network: 12 },
    { label: "Jun 10", cpu: 52, memory: 66, gpu: 25, storage: 40, network: 11 },
    { label: "Jun 11", cpu: 47, memory: 54, gpu: 23, storage: 37, network: 10 },
  ],
  "24H": [
    { label: "00:00", cpu: 22, memory: 28, gpu: 12, storage: 30, network: 7 },
    { label: "03:00", cpu: 18, memory: 24, gpu: 10, storage: 29, network: 6 },
    { label: "06:00", cpu: 31, memory: 38, gpu: 16, storage: 31, network: 9 },
    { label: "09:00", cpu: 54, memory: 66, gpu: 24, storage: 36, network: 12 },
    { label: "12:00", cpu: 63, memory: 80, gpu: 28, storage: 39, network: 13 },
    { label: "15:00", cpu: 58, memory: 74, gpu: 26, storage: 40, network: 12 },
    { label: "18:00", cpu: 49, memory: 60, gpu: 22, storage: 37, network: 11 },
    { label: "21:00", cpu: 36, memory: 44, gpu: 18, storage: 33, network: 9 },
  ],
};

// Per-resource dollar weight used to derive the "Cost" view from usage percent.
export const COST_WEIGHT: Record<ResourceKey, number> = {
  cpu: 0.046,
  memory: 0.025,
  gpu: 0.05,
  storage: 0.018,
  network: 0.008,
};

export type TopSandbox = {
  name: string;
  cost: string;
  cpu: number;
  memory: number;
  lastActive: string;
};

export const TOP_SANDBOXES: TopSandbox[] = [
  { name: "image-worker-prod", cost: "$28.43", cpu: 214, memory: 512, lastActive: "2h ago" },
  { name: "ai-agent-runner", cost: "$19.22", cpu: 164, memory: 256, lastActive: "5h ago" },
  { name: "crawler-service", cost: "$11.15", cpu: 98, memory: 128, lastActive: "1h ago" },
  { name: "report-generator", cost: "$7.61", cpu: 62, memory: 96, lastActive: "8h ago" },
  { name: "data-sync", cost: "$4.01", cpu: 34, memory: 48, lastActive: "3h ago" },
];

export type MonthlyPoint = { label: string; cpu: number; disk: number; ram: number };

// Monthly cost breakdown ($), stacked CPU / Disk / RAM. Activity concentrates in
// the most recent month, matching the Figma chart.
export const MONTHLY: MonthlyPoint[] = [
  { label: "Jul 2025", cpu: 0, disk: 0, ram: 0 },
  { label: "Aug 2025", cpu: 0, disk: 0, ram: 0 },
  { label: "Sep 2025", cpu: 0, disk: 0, ram: 0 },
  { label: "Oct 2025", cpu: 0, disk: 0, ram: 0 },
  { label: "Nov 2025", cpu: 0, disk: 0, ram: 0 },
  { label: "Dec 2025", cpu: 0, disk: 0, ram: 0 },
  { label: "Jan 2026", cpu: 0, disk: 0, ram: 0 },
  { label: "Feb 2026", cpu: 0, disk: 0, ram: 0 },
  { label: "Mar 2026", cpu: 0, disk: 0, ram: 0 },
  { label: "Apr 2026", cpu: 0, disk: 0, ram: 0 },
  { label: "May 2026", cpu: 0.047, disk: 0.005, ram: 0.018 },
  { label: "Jun 2026", cpu: 0.004, disk: 0.001, ram: 0.002 },
];

export const MONTHLY_SERIES: { key: "cpu" | "disk" | "ram"; label: string; color: string }[] = [
  { key: "cpu", label: "CPU", color: "#3B82F6" },
  { key: "disk", label: "Disk", color: "#A855F7" },
  { key: "ram", label: "RAM", color: "#22C55E" },
];
