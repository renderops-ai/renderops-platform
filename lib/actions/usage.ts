"use server";

import { and, asc, eq, gte } from "drizzle-orm";
import { db } from "@/lib/db";
import { profiles, tierConfigs, usageLogs } from "@/lib/db/schema";
import { getUser } from "@/lib/auth-session";

export type UsageRange = "1H" | "6H" | "24H" | "30D";

export type UsageSeriesPoint = {
  date: string;
  cost: number;
  durationMs: number;
  executionCount: number;
  uptimeMs: number;
};

export type UsageSummary = {
  hasData: boolean;
  monthSpendUsd: number;
  execCount: number;
  totalDurationMs: number;
  billableDurationMs: number;
  executionDurationMs: number;
  uptimeDurationMs: number;
  executionCostUsd: number;
  uptimeCostUsd: number;
  successRate: number;
  avgDurationMs: number;
  creditRemainingUsd: number;
  tier: string;
  rateUsdPerSec: number;
  rateUsdPerHour: number;
  daily: UsageSeriesPoint[];
  series: Record<UsageRange, UsageSeriesPoint[]>;
  byLanguage: { language: string; count: number; cost: number; pct: number }[];
};

type UsageLogRow = {
  cost_usd: number | string | null;
  duration_ms: number | null;
  exit_code: number | null;
  language: string | null;
  execution_type: string | null;
  created_at: string | null;
};

const EMPTY_SERIES: Record<UsageRange, UsageSeriesPoint[]> = {
  "1H": [],
  "6H": [],
  "24H": [],
  "30D": [],
};

const EMPTY: UsageSummary = {
  hasData: false,
  monthSpendUsd: 0,
  execCount: 0,
  totalDurationMs: 0,
  billableDurationMs: 0,
  executionDurationMs: 0,
  uptimeDurationMs: 0,
  executionCostUsd: 0,
  uptimeCostUsd: 0,
  successRate: 0,
  avgDurationMs: 0,
  creditRemainingUsd: 0,
  tier: "payg",
  rateUsdPerSec: 0,
  rateUsdPerHour: 0,
  daily: [],
  series: EMPTY_SERIES,
  byLanguage: [],
};

function startOfUtcMonth(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

function rangeStart(range: UsageRange, now: Date) {
  const start = new Date(now);
  if (range === "1H") start.setTime(now.getTime() - 60 * 60 * 1000);
  if (range === "6H") start.setTime(now.getTime() - 6 * 60 * 60 * 1000);
  if (range === "24H") start.setTime(now.getTime() - 24 * 60 * 60 * 1000);
  if (range === "30D") start.setTime(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  return start;
}

function bucketMs(range: UsageRange) {
  if (range === "1H") return 5 * 60 * 1000;
  if (range === "6H") return 30 * 60 * 1000;
  if (range === "24H") return 2 * 60 * 60 * 1000;
  return 24 * 60 * 60 * 1000;
}

function formatBucketLabel(date: Date, range: UsageRange) {
  if (range === "30D") {
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function isUptime(row: UsageLogRow) {
  return row.execution_type === "session_uptime";
}

function isExecution(row: UsageLogRow) {
  return !isUptime(row);
}

function rowDurationMs(row: UsageLogRow) {
  return Math.max(0, Number(row.duration_ms) || 0);
}

function rowCostUsd(row: UsageLogRow, rateUsdPerSec: number) {
  const stored = Number(row.cost_usd);
  if (Number.isFinite(stored) && stored > 0) return stored;
  return (rowDurationMs(row) / 1000) * rateUsdPerSec;
}

function buildSeries(
  rows: UsageLogRow[],
  range: UsageRange,
  now: Date,
  rateUsdPerSec: number
): UsageSeriesPoint[] {
  const start = rangeStart(range, now);
  const size = bucketMs(range);
  const bucketCount = Math.ceil((now.getTime() - start.getTime()) / size) + 1;
  const points = Array.from({ length: bucketCount }, (_, i) => {
    const bucketStart = new Date(start.getTime() + i * size);
    return {
      date: formatBucketLabel(bucketStart, range),
      cost: 0,
      durationMs: 0,
      executionCount: 0,
      uptimeMs: 0,
    };
  });

  for (const row of rows) {
    if (!row.created_at) continue;
    const createdAt = new Date(row.created_at);
    if (createdAt < start || createdAt > now) continue;

    const index = Math.min(
      points.length - 1,
      Math.max(0, Math.floor((createdAt.getTime() - start.getTime()) / size))
    );
    const durationMs = rowDurationMs(row);
    points[index].cost += rowCostUsd(row, rateUsdPerSec);
    points[index].durationMs += durationMs;
    if (isUptime(row)) {
      points[index].uptimeMs += durationMs;
    } else {
      points[index].executionCount += 1;
    }
  }

  return points.map((point) => ({
    ...point,
    cost: +point.cost.toFixed(6),
  }));
}

// Aggregates current-user usage_logs. Stored cost_usd is authoritative; if it is
// missing/zero, the dashboard estimates cost from the user's current tier rate.
export async function getUsageSummary(): Promise<UsageSummary> {
  const authUser = await getUser();
  if (!authUser) return EMPTY;

  const now = new Date();
  const monthStart = startOfUtcMonth(now);
  const thirtyDayStart = rangeStart("30D", now);
  const queryStart = new Date(Math.min(monthStart.getTime(), thirtyDayStart.getTime()));

  const [profile] = await db
    .select({ free_usd_remaining: profiles.freeUsdRemaining, tier: profiles.tier })
    .from(profiles)
    .where(eq(profiles.id, authUser.id))
    .limit(1);

  const tier = profile?.tier ?? "payg";

  const [logsRes, tierConfigRes] = await Promise.all([
    db
      .select({
        cost_usd: usageLogs.costUsd,
        duration_ms: usageLogs.durationMs,
        exit_code: usageLogs.exitCode,
        language: usageLogs.language,
        execution_type: usageLogs.executionType,
        created_at: usageLogs.createdAt,
      })
      .from(usageLogs)
      .where(and(eq(usageLogs.userId, authUser.id), gte(usageLogs.createdAt, queryStart.toISOString())))
      .orderBy(asc(usageLogs.createdAt)),
    db
      .select({ rate_usd_per_sec: tierConfigs.rateUsdPerSec })
      .from(tierConfigs)
      .where(eq(tierConfigs.name, tier))
      .limit(1),
  ]);

  const rows: UsageLogRow[] = logsRes;
  const rateUsdPerSec = Number(tierConfigRes[0]?.rate_usd_per_sec) || 0;

  let monthSpend = 0;
  let totalDur = 0;
  let executionDur = 0;
  let uptimeDur = 0;
  let executionCost = 0;
  let uptimeCost = 0;
  let executionCount = 0;
  let success = 0;
  const langMap = new Map<string, { count: number; cost: number }>();

  for (const row of rows) {
    if (!row.created_at) continue;
    const createdAt = new Date(row.created_at);
    const durationMs = rowDurationMs(row);
    const cost = rowCostUsd(row, rateUsdPerSec);
    const monthScoped = createdAt >= monthStart && createdAt <= now;

    if (monthScoped) {
      monthSpend += cost;
      totalDur += durationMs;

      if (isUptime(row)) {
        uptimeDur += durationMs;
        uptimeCost += cost;
      } else {
        executionCount++;
        executionDur += durationMs;
        executionCost += cost;
        if (row.exit_code === 0) success++;
      }

      const language = row.language || "unknown";
      const entry = langMap.get(language) || { count: 0, cost: 0 };
      entry.count++;
      entry.cost += cost;
      langMap.set(language, entry);
    }
  }

  const series: Record<UsageRange, UsageSeriesPoint[]> = {
    "1H": buildSeries(rows, "1H", now, rateUsdPerSec),
    "6H": buildSeries(rows, "6H", now, rateUsdPerSec),
    "24H": buildSeries(rows, "24H", now, rateUsdPerSec),
    "30D": buildSeries(rows, "30D", now, rateUsdPerSec),
  };

  const byLanguage = [...langMap.entries()]
    .map(([language, value]) => ({
      language,
      count: value.count,
      cost: +value.cost.toFixed(6),
      pct: monthSpend > 0 ? Math.round((value.cost / monthSpend) * 100) : 0,
    }))
    .sort((a, b) => b.cost - a.cost);

  return {
    hasData: rows.length > 0,
    monthSpendUsd: +monthSpend.toFixed(6),
    execCount: executionCount,
    totalDurationMs: totalDur,
    billableDurationMs: totalDur,
    executionDurationMs: executionDur,
    uptimeDurationMs: uptimeDur,
    executionCostUsd: +executionCost.toFixed(6),
    uptimeCostUsd: +uptimeCost.toFixed(6),
    successRate: executionCount ? Math.round((success / executionCount) * 100) : 0,
    avgDurationMs: executionCount ? Math.round(executionDur / executionCount) : 0,
    creditRemainingUsd: Number(profile?.free_usd_remaining) || 0,
    tier,
    rateUsdPerSec,
    rateUsdPerHour: rateUsdPerSec * 3600,
    daily: series["30D"],
    series,
    byLanguage,
  };
}
