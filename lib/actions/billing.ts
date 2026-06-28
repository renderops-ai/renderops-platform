"use server";

import { createClient } from "@/lib/supabase/server";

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
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return EMPTY;

  const now = new Date();
  const monthStart = startOfUtcMonth(now);
  const nextMonthStart = startOfNextUtcMonth(now);

  const { data: profile } = await supabase
    .from("profiles")
    .select("tier, free_usd_remaining")
    .eq("id", user.id)
    .single();

  const tier = profile?.tier ?? "payg";

  const [tierConfigRes, usageRes] = await Promise.all([
    supabase
      .from("tier_configs")
      .select("rate_usd_per_sec, max_sessions, workers, pool_size")
      .eq("name", tier)
      .single(),
    supabase
      .from("usage_logs")
      .select("cost_usd, duration_ms")
      .eq("user_id", user.id)
      .gte("created_at", monthStart.toISOString())
      .lt("created_at", nextMonthStart.toISOString()),
  ]);

  const rateUsdPerSec = Number(tierConfigRes.data?.rate_usd_per_sec) || 0;
  const rows = usageRes.data ?? [];
  const monthSpendUsd = rows.reduce(
    (sum, row) => {
      const stored = Number(row.cost_usd);
      if (Number.isFinite(stored) && stored > 0) return sum + stored;
      return sum + ((Number(row.duration_ms) || 0) / 1000) * rateUsdPerSec;
    },
    0
  );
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
    maxSessions: tierConfigRes.data?.max_sessions ?? 0,
    workers: tierConfigRes.data?.workers ?? 0,
    poolSize: tierConfigRes.data?.pool_size ?? 0,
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
