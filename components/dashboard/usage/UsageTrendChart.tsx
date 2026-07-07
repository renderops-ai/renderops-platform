"use client";

import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart } from "recharts";
import { RESOURCE_META } from "./usageData";
import type { TrendPoint, UsageResource } from "@/lib/actions/usageMeters";

type Metric = "usage" | "cost";

// Map a TrendPoint to { label, cpu, ram, disk } for the active metric.
function toSeries(points: TrendPoint[], metric: Metric) {
  return points.map((p) =>
    metric === "usage"
      ? { label: p.label, cpu: p.cpuUsage, ram: p.ramUsage, disk: p.diskUsage }
      : { label: p.label, cpu: p.cpuCost, ram: p.ramCost, disk: p.diskCost }
  );
}

function TrendTooltip({ active, payload, label, metric }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2.5 shadow-xl">
      <p className="mb-1.5 text-[11px] text-neutral-400">{label}</p>
      <div className="space-y-1">
        {payload.map((p: any) => (
          <div key={p.dataKey} className="flex items-center gap-2 text-[11px]">
            <span className="h-0.5 w-3 rounded-full" style={{ background: p.stroke }} />
            <span className="text-neutral-400">{p.name}</span>
            <span className="ml-auto font-semibold tabular-nums text-white">
              {metric === "cost" ? `$${Number(p.value).toFixed(3)}` : `${Number(p.value).toFixed(2)}h`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function UsageTrendChart({
  points,
  metric,
  visible,
}: {
  points: TrendPoint[];
  metric: Metric;
  visible: Record<UsageResource, boolean>;
}) {
  const data = toSeries(points, metric);
  const isCost = metric === "cost";

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
        <CartesianGrid stroke="#1A1A1A" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: "#52525B", fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: "#262626" }}
          interval="preserveStartEnd"
          minTickGap={28}
          tickMargin={10}
        />
        <YAxis
          tickFormatter={(v) => (isCost ? `$${Number(v).toFixed(2)}` : `${Number(v).toFixed(1)}h`)}
          tick={{ fill: "#52525B", fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          width={52}
        />
        <Tooltip content={<TrendTooltip metric={metric} />} cursor={{ stroke: "#404040", strokeWidth: 1 }} />
        {RESOURCE_META.map((r) =>
          visible[r.key] ? (
            <Line key={r.key} type="monotone" dataKey={r.key} name={r.label} stroke={r.color} strokeWidth={1.75} dot={false} activeDot={{ r: 3, fill: r.color }} />
          ) : null
        )}
      </LineChart>
    </ResponsiveContainer>
  );
}
