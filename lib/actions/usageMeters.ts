"use server";

import { and, asc, eq, gte, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { sandboxes, tierRates, usageMeters } from "@/lib/db/schema";
import { getUser } from "@/lib/auth-session";

// ── Types ───────────────────────────────────────────────────────────────────

export type UsageRange = "24H" | "7D" | "30D";
export type UsageResource = "cpu" | "ram" | "disk";

export type TrendPoint = {
  label: string;
  cpuUsage: number; ramUsage: number; diskUsage: number; // resource-hours
  cpuCost: number; ramCost: number; diskCost: number;     // USD
};
export type TopSandbox = { id: string; name: string; costUsd: number; vcpuHours: number; ramGbHours: number };
export type MonthlyPoint = { label: string; cpu: number; disk: number; ram: number }; // USD per resource

export type UsageMetrics = {
  hasData: boolean;
  totalCostUsd: number;
  sandboxCount: number;
  vcpuHours: number;
  ramGbHours: number;
  diskGbHours: number;
  breakdown: { cpu: number; ram: number; disk: number }; // cost share %
  trend: Record<UsageRange, TrendPoint[]>;
  topSandboxes: TopSandbox[];
  monthly: MonthlyPoint[];
};

type MeterRow = {
  sandbox_id: string | null;
  tier: string | null;
  bucket: string;
  vcpu_seconds: number;
  ram_gb_seconds: number;
  disk_gb_seconds: number;
};

type Rate = { rate_vcpu_sec: number; rate_gb_ram_sec: number; rate_gb_disk_hour: number };
const ZERO_RATE: Rate = { rate_vcpu_sec: 0, rate_gb_ram_sec: 0, rate_gb_disk_hour: 0 };

const r2 = (n: number) => +n.toFixed(2);
const r4 = (n: number) => +n.toFixed(4);

// ── Helpers ──────────────────────────────────────────────────────────────────

function truncate(d: Date, grain: "hour" | "day"): Date {
  const x = new Date(d);
  x.setUTCMinutes(0, 0, 0);
  if (grain === "day") x.setUTCHours(0);
  return x;
}
function labelFor(d: Date, grain: "hour" | "day"): string {
  return grain === "hour"
    ? d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "UTC" })
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

// ── Main ─────────────────────────────────────────────────────────────────────

const EMPTY: UsageMetrics = {
  hasData: false,
  totalCostUsd: 0, sandboxCount: 0, vcpuHours: 0, ramGbHours: 0, diskGbHours: 0,
  breakdown: { cpu: 0, ram: 0, disk: 0 },
  trend: { "24H": [], "7D": [], "30D": [] },
  topSandboxes: [],
  monthly: [],
};

export async function getUsageMetrics(): Promise<UsageMetrics> {
  const authUser = await getUser();
  if (!authUser) return EMPTY;

  const now = new Date();
  const yearAgo = new Date(now.getTime() - 366 * 24 * 3600 * 1000);

  const [meterData, rateData] = await Promise.all([
    db
      .select({
        sandbox_id: usageMeters.sandboxId,
        tier: usageMeters.tier,
        bucket: usageMeters.bucket,
        vcpu_seconds: usageMeters.vcpuSeconds,
        ram_gb_seconds: usageMeters.ramGbSeconds,
        disk_gb_seconds: usageMeters.diskGbSeconds,
      })
      .from(usageMeters)
      .where(and(eq(usageMeters.userId, authUser.id), gte(usageMeters.bucket, yearAgo.toISOString())))
      .orderBy(asc(usageMeters.bucket))
      .limit(100000),
    db
      .select({
        tier: tierRates.tier,
        effective_from: tierRates.effectiveFrom,
        rate_vcpu_sec: tierRates.rateVcpuSec,
        rate_gb_ram_sec: tierRates.rateGbRamSec,
        rate_gb_disk_hour: tierRates.rateGbDiskHour,
      })
      .from(tierRates),
  ]);

  const rows: MeterRow[] = meterData;

  // Latest effective rate per tier (effective_from <= now wins; else newest).
  const rateByTier = new Map<string, Rate & { effective_from: string }>();
  for (const r of rateData) {
    const cur = rateByTier.get(r.tier);
    const eligible = new Date(r.effective_from) <= now;
    if (!cur || (eligible && new Date(r.effective_from) > new Date(cur.effective_from))) {
      rateByTier.set(r.tier, r);
    }
  }
  const rateOf = (tier: string | null): Rate =>
    rateByTier.get(tier ?? "") ?? rateByTier.get("payg") ?? ZERO_RATE;

  // Cost contribution of a row, split by resource.
  function cost(row: MeterRow) {
    const rate = rateOf(row.tier);
    return {
      cpu: row.vcpu_seconds * rate.rate_vcpu_sec,
      ram: row.ram_gb_seconds * rate.rate_gb_ram_sec,
      disk: (row.disk_gb_seconds / 3600) * rate.rate_gb_disk_hour,
    };
  }

  // ── Current-month totals + breakdown + top sandboxes ──
  const monthStart = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1);
  const monthRows = rows.filter((r) => new Date(r.bucket).getTime() >= monthStart);

  let vcpuSec = 0, ramSec = 0, diskSec = 0, cCpu = 0, cRam = 0, cDisk = 0;
  const perSandbox = new Map<string, { cost: number; vcpu: number; ram: number }>();
  for (const row of monthRows) {
    vcpuSec += row.vcpu_seconds;
    ramSec += row.ram_gb_seconds;
    diskSec += row.disk_gb_seconds;
    const c = cost(row);
    cCpu += c.cpu; cRam += c.ram; cDisk += c.disk;
    if (row.sandbox_id) {
      const e = perSandbox.get(row.sandbox_id) ?? { cost: 0, vcpu: 0, ram: 0 };
      e.cost += c.cpu + c.ram + c.disk;
      e.vcpu += row.vcpu_seconds;
      e.ram += row.ram_gb_seconds;
      perSandbox.set(row.sandbox_id, e);
    }
  }
  const totalCost = cCpu + cRam + cDisk;

  // Resolve names for the top sandboxes.
  const topIds = [...perSandbox.entries()].sort((a, b) => b[1].cost - a[1].cost).slice(0, 5).map(([id]) => id);
  const nameById = new Map<string, string>();
  if (topIds.length > 0) {
    const sbx = await db
      .select({ id: sandboxes.id, name: sandboxes.name })
      .from(sandboxes)
      .where(inArray(sandboxes.id, topIds));
    for (const s of sbx) nameById.set(s.id, s.name ?? s.id);
  }
  const topSandboxes: TopSandbox[] = topIds.map((id) => {
    const e = perSandbox.get(id)!;
    return { id, name: nameById.get(id) ?? id, costUsd: r4(e.cost), vcpuHours: r2(e.vcpu / 3600), ramGbHours: r2(e.ram / 3600) };
  });

  // ── Trend per range ──
  function buildTrend(grain: "hour" | "day", windowMs: number): TrendPoint[] {
    const start = truncate(new Date(now.getTime() - windowMs), grain);
    const step = grain === "hour" ? 3600e3 : 86400e3;
    const map = new Map<string, TrendPoint>();
    for (let t = start.getTime(); t <= now.getTime(); t += step) {
      const d = new Date(t);
      map.set(d.toISOString(), { label: labelFor(d, grain), cpuUsage: 0, ramUsage: 0, diskUsage: 0, cpuCost: 0, ramCost: 0, diskCost: 0 });
    }
    for (const row of rows) {
      const bd = new Date(row.bucket);
      if (bd < start) continue;
      const p = map.get(truncate(bd, grain).toISOString());
      if (!p) continue;
      p.cpuUsage += row.vcpu_seconds / 3600;
      p.ramUsage += row.ram_gb_seconds / 3600;
      p.diskUsage += row.disk_gb_seconds / 3600;
      const c = cost(row);
      p.cpuCost += c.cpu; p.ramCost += c.ram; p.diskCost += c.disk;
    }
    return [...map.values()].map((p) => ({
      label: p.label,
      cpuUsage: r2(p.cpuUsage), ramUsage: r2(p.ramUsage), diskUsage: r2(p.diskUsage),
      cpuCost: r4(p.cpuCost), ramCost: r4(p.ramCost), diskCost: r4(p.diskCost),
    }));
  }

  // ── Monthly (last 12 months) ──
  const monthly: MonthlyPoint[] = [];
  const monthMap = new Map<string, { cpu: number; disk: number; ram: number }>();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
    monthMap.set(key, { cpu: 0, disk: 0, ram: 0 });
    monthly.push({ label: d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }), cpu: 0, disk: 0, ram: 0 });
  }
  for (const row of rows) {
    const d = new Date(row.bucket);
    const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
    const e = monthMap.get(key);
    if (!e) continue;
    const c = cost(row);
    e.cpu += c.cpu; e.disk += c.disk; e.ram += c.ram;
  }
  for (let i = 11, j = 0; i >= 0; i--, j++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    const e = monthMap.get(`${d.getUTCFullYear()}-${d.getUTCMonth()}`)!;
    monthly[j].cpu = r4(e.cpu); monthly[j].disk = r4(e.disk); monthly[j].ram = r4(e.ram);
  }

  return {
    hasData: rows.length > 0,
    totalCostUsd: r4(totalCost),
    sandboxCount: new Set(monthRows.map((r) => r.sandbox_id).filter(Boolean)).size,
    vcpuHours: r2(vcpuSec / 3600),
    ramGbHours: r2(ramSec / 3600),
    diskGbHours: r2(diskSec / 3600),
    breakdown: {
      cpu: totalCost > 0 ? Math.round((cCpu / totalCost) * 100) : 0,
      ram: totalCost > 0 ? Math.round((cRam / totalCost) * 100) : 0,
      disk: totalCost > 0 ? Math.round((cDisk / totalCost) * 100) : 0,
    },
    trend: {
      "24H": buildTrend("hour", 24 * 3600e3),
      "7D": buildTrend("day", 7 * 86400e3),
      "30D": buildTrend("day", 30 * 86400e3),
    },
    topSandboxes,
    monthly,
  };
}
