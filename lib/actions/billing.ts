"use server";

import { and, eq, gte, lt } from "drizzle-orm";
import { db } from "@/lib/db";
import { profiles, tierConfigs, usageLogs } from "@/lib/db/schema";
import { getUser } from "@/lib/auth-session";

export type BillingSummary = {
  hasData: boolean;
  tier: string;
  freeUsdRemaining: number;
  rateUsdPerSec: number;
  rateUsdPerHour: number;
  maxSessions: number;
  workers: number;
  poolSize: number;
  monthSpendUsd: number;
  forecastUsd: number;
  currentMonthLabel: string;
  nextInvoiceDate: string;
};

const EMPTY: BillingSummary = {
  hasData: false,
  tier: "payg",
  freeUsdRemaining: 0,
  rateUsdPerSec: 0,
  rateUsdPerHour: 0,
  maxSessions: 0,
  workers: 0,
  poolSize: 0,
  monthSpendUsd: 0,
  forecastUsd: 0,
  currentMonthLabel: new Date().toLocaleDateString("en-US", { month: "short" }),
  nextInvoiceDate: "",
};

function startOfUtcMonth(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

function startOfNextUtcMonth(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
}

function daysInUtcMonth(now = new Date()) {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate();
}

export async function getBillingSummary(): Promise<BillingSummary> {
  const authUser = await getUser();
  if (!authUser) return EMPTY;

  const now = new Date();
  const monthStart = startOfUtcMonth(now);
  const nextMonthStart = startOfNextUtcMonth(now);

  const [profile] = await db
    .select({ tier: profiles.tier, free_usd_remaining: profiles.freeUsdRemaining })
    .from(profiles)
    .where(eq(profiles.id, authUser.id))
    .limit(1);

  const tier = profile?.tier ?? "payg";

  const [tierConfigRows, usageRows] = await Promise.all([
    db
      .select({
        rate_usd_per_sec: tierConfigs.rateUsdPerSec,
        max_sessions: tierConfigs.maxSessions,
        workers: tierConfigs.workers,
        pool_size: tierConfigs.poolSize,
      })
      .from(tierConfigs)
      .where(eq(tierConfigs.name, tier))
      .limit(1),
    db
      .select({ cost_usd: usageLogs.costUsd, duration_ms: usageLogs.durationMs })
      .from(usageLogs)
      .where(
        and(
          eq(usageLogs.userId, authUser.id),
          gte(usageLogs.createdAt, monthStart.toISOString()),
          lt(usageLogs.createdAt, nextMonthStart.toISOString())
        )
      ),
  ]);

  const tierConfig = tierConfigRows[0];
  const rateUsdPerSec = Number(tierConfig?.rate_usd_per_sec) || 0;
  const rows = usageRows;
  const monthSpendUsd = rows.reduce((sum, row) => {
    const stored = Number(row.cost_usd);
    if (Number.isFinite(stored) && stored > 0) return sum + stored;
    return sum + ((Number(row.duration_ms) || 0) / 1000) * rateUsdPerSec;
  }, 0);
  const elapsedDays = Math.max(
    1,
    Math.ceil((now.getTime() - monthStart.getTime()) / 86_400_000)
  );
  const forecastUsd = monthSpendUsd
    ? (monthSpendUsd / elapsedDays) * daysInUtcMonth(now)
    : 0;

  return {
    hasData: rows.length > 0,
    tier,
    freeUsdRemaining: Number(profile?.free_usd_remaining) || 0,
    rateUsdPerSec,
    rateUsdPerHour: rateUsdPerSec * 3600,
    maxSessions: tierConfig?.max_sessions ?? 0,
    workers: tierConfig?.workers ?? 0,
    poolSize: tierConfig?.pool_size ?? 0,
    monthSpendUsd: +monthSpendUsd.toFixed(4),
    forecastUsd: +forecastUsd.toFixed(2),
    currentMonthLabel: now.toLocaleDateString("en-US", { month: "short" }),
    nextInvoiceDate: nextMonthStart.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
  };
}
