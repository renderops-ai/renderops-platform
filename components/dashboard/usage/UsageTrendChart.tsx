"use client";

import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart } from "recharts";
import { RESOURCE_META, COST_WEIGHT, TREND, type ResourceKey, type UsageRange } from "./usageData";

type Metric = "usage" | "cost";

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
              {metric === "cost" ? `$${Number(p.value).toFixed(3)}` : `${p.value}%`}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function UsageTrendChart({
  range,
  metric,
  visible,
}: {
  range: UsageRange;
  metric: Metric;
  visible: Record<ResourceKey, boolean>;
}) {
  const data = TREND[range].map((point) => {
    if (metric === "usage") return point;
    // Cost view: scale each resource's percent by its dollar weight.
    return {
      label: point.label,
      cpu: +(point.cpu * COST_WEIGHT.cpu / 100).toFixed(4),
      memory: +(point.memory * COST_WEIGHT.memory / 100).toFixed(4),
      gpu: +(point.gpu * COST_WEIGHT.gpu / 100).toFixed(4),
      storage: +(point.storage * COST_WEIGHT.storage / 100).toFixed(4),
      network: +(point.network * COST_WEIGHT.network / 100).toFixed(4),
    };
  });

  const isUsage = metric === "usage";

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
          domain={isUsage ? [0, 100] : [0, "auto"]}
          ticks={isUsage ? [0, 25, 50, 75, 100] : undefined}
          tickFormatter={(v) => (isUsage ? `${v}%` : `$${Number(v).toFixed(2)}`)}
          tick={{ fill: "#52525B", fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          width={48}
        />
        <Tooltip content={<TrendTooltip metric={metric} />} cursor={{ stroke: "#404040", strokeWidth: 1 }} />
        {RESOURCE_META.map((r) =>
          visible[r.key] ? (
            <Line
              key={r.key}
              type="monotone"
              dataKey={r.key}
              name={r.label}
              stroke={r.color}
              strokeWidth={1.75}
              dot={false}
              activeDot={{ r: 3, fill: r.color }}
            />
          ) : null
        )}
      </LineChart>
    </ResponsiveContainer>
  );
}
