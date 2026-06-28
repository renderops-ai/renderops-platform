"use client";

import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, ComposedChart } from "recharts";
import type { UsageRange, UsageSeriesPoint } from "@/lib/actions/usage";

const GREEN = "#22C55E";

function formatUsd(value: number) {
  if (value === 0) return "$0.00";
  if (Math.abs(value) < 0.01) return `$${value.toFixed(4)}`;
  return `$${value.toFixed(2)}`;
}

function SpendTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload as UsageSeriesPoint;
  const billableSeconds = point.durationMs / 1000;

  return (
    <div className="rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2.5 shadow-xl">
      <p className="mb-1 text-[11px] text-neutral-400">{label}</p>
      <div className="flex items-center gap-3 text-[11px]">
        <span className="h-0.5 w-3 rounded-full" style={{ background: GREEN }} />
        <span className="text-neutral-400">billable time</span>
        <span className="font-semibold tabular-nums text-white">{formatSeconds(billableSeconds)}</span>
      </div>
      <p className="mt-1 text-[11px] text-neutral-500">
        {point.executionCount} runs · {formatSeconds(point.uptimeMs / 1000)} uptime
      </p>
      <p className="mt-0.5 text-[11px] text-neutral-500">
        {formatUsd(point.cost)} estimated cost
      </p>
    </div>
  );
}

function formatSeconds(seconds: number) {
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const minutes = seconds / 60;
  if (minutes < 60) return `${minutes.toFixed(1)}m`;
  return `${(minutes / 60).toFixed(1)}h`;
}

export function DailySpendChart({
  points,
  range,
}: {
  points: UsageSeriesPoint[];
  range: UsageRange;
}) {
  const chartData = points.map((point) => ({
    ...point,
    billableSeconds: point.durationMs / 1000,
  }));
  const max = Math.max(1, ...chartData.map((d) => d.billableSeconds));
  const top = Math.ceil(max * 1.25);
  const ticks = [0, top / 3, (top * 2) / 3, top].map((t) => Math.round(t));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <ComposedChart data={chartData} margin={{ top: 8, right: 8, bottom: 0, left: -4 }}>
        <defs>
          <linearGradient id={`billableFill-${range}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={GREEN} stopOpacity={0.18} />
            <stop offset="100%" stopColor={GREEN} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="#1A1A1A" vertical={false} />
        <XAxis dataKey="date" tick={{ fill: "#52525B", fontSize: 11 }} tickLine={false} axisLine={{ stroke: "#262626" }} interval="preserveStartEnd" minTickGap={36} tickMargin={10} />
        <YAxis domain={[0, top]} ticks={ticks} tickFormatter={(v) => formatSeconds(Number(v))} tick={{ fill: "#52525B", fontSize: 11 }} tickLine={false} axisLine={false} width={52} />
        <Tooltip content={<SpendTooltip />} cursor={{ stroke: "#404040", strokeWidth: 1 }} />
        <Area type="monotone" dataKey="billableSeconds" stroke="none" fill={`url(#billableFill-${range})`} />
        <Line type="monotone" dataKey="billableSeconds" stroke={GREEN} strokeWidth={1.75} dot={false} activeDot={{ r: 3, fill: GREEN }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}
