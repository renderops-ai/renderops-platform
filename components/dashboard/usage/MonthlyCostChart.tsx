"use client";

import { Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart } from "recharts";
import { MONTHLY, MONTHLY_SERIES } from "./usageData";

function MonthlyTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  const total = payload.reduce((sum: number, p: any) => sum + Number(p.value), 0);
  return (
    <div className="rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2.5 shadow-xl">
      <p className="mb-1.5 text-[11px] text-neutral-400">{label}</p>
      <div className="space-y-1">
        {payload
          .slice()
          .reverse()
          .map((p: any) => (
            <div key={p.dataKey} className="flex items-center gap-2 text-[11px]">
              <span className="h-2 w-2 rounded-sm" style={{ background: p.fill }} />
              <span className="text-neutral-400">{p.name}</span>
              <span className="ml-auto font-semibold tabular-nums text-white">${Number(p.value).toFixed(3)}</span>
            </div>
          ))}
        <div className="mt-1 flex items-center gap-2 border-t border-neutral-800 pt-1 text-[11px]">
          <span className="text-neutral-400">Total</span>
          <span className="ml-auto font-semibold tabular-nums text-white">${total.toFixed(3)}</span>
        </div>
      </div>
    </div>
  );
}

export function MonthlyCostChart() {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={MONTHLY} margin={{ top: 8, right: 8, bottom: 0, left: -4 }} barCategoryGap="35%">
        <CartesianGrid stroke="#1A1A1A" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fill: "#52525B", fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: "#262626" }}
          interval={0}
          tickMargin={10}
        />
        <YAxis
          domain={[0, 0.08]}
          ticks={[0, 0.03, 0.06, 0.08]}
          tickFormatter={(v) => `$${Number(v).toFixed(2)}`}
          tick={{ fill: "#52525B", fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          width={52}
        />
        <Tooltip content={<MonthlyTooltip />} cursor={{ fill: "#ffffff08" }} />
        {MONTHLY_SERIES.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            name={s.label}
            stackId="cost"
            fill={s.color}
            radius={i === MONTHLY_SERIES.length - 1 ? [3, 3, 0, 0] : [0, 0, 0, 0]}
            maxBarSize={28}
          />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
