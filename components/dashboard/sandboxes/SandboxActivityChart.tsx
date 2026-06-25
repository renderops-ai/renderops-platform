"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const RUNNING = "#22C55E";
const SLEEPING = "#F59E0B";
const STOPPED = "#737373";

// Static sample series matching the design (24h).
const DATA = [
  { t: "00:00", running: 2, sleeping: 3, stopped: 1 },
  { t: "01:00", running: 2, sleeping: 4, stopped: 1 },
  { t: "02:00", running: 1, sleeping: 3, stopped: 1 },
  { t: "03:00", running: 2, sleeping: 3, stopped: 0 },
  { t: "04:00", running: 1, sleeping: 2, stopped: 1 },
  { t: "05:00", running: 2, sleeping: 3, stopped: 1 },
  { t: "06:00", running: 1, sleeping: 2, stopped: 0 },
  { t: "07:00", running: 2, sleeping: 3, stopped: 1 },
  { t: "08:00", running: 0, sleeping: 3, stopped: 1 },
  { t: "09:00", running: 2, sleeping: 4, stopped: 1 },
  { t: "10:00", running: 2, sleeping: 5, stopped: 1 },
  { t: "11:00", running: 2, sleeping: 4, stopped: 1 },
  { t: "12:00", running: 2, sleeping: 5, stopped: 1 },
  { t: "13:00", running: 1, sleeping: 4, stopped: 2 },
  { t: "14:00", running: 3, sleeping: 4, stopped: 1 },
  { t: "15:00", running: 2, sleeping: 5, stopped: 1 },
  { t: "16:00", running: 1, sleeping: 4, stopped: 2 },
  { t: "17:00", running: 3, sleeping: 4, stopped: 1 },
  { t: "18:00", running: 2, sleeping: 4, stopped: 1 },
  { t: "19:00", running: 3, sleeping: 5, stopped: 1 },
  { t: "20:00", running: 2, sleeping: 4, stopped: 1 },
  { t: "21:00", running: 3, sleeping: 4, stopped: 1 },
  { t: "22:00", running: 3, sleeping: 5, stopped: 1 },
  { t: "23:00", running: 3, sleeping: 5, stopped: 1 },
];

const LABELS: Record<string, string> = { running: "running", sleeping: "sleeping", stopped: "stopped" };
const COLORS: Record<string, string> = { running: RUNNING, sleeping: SLEEPING, stopped: STOPPED };

function ChartTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2.5 shadow-xl">
      <p className="mb-1.5 text-[11px] text-neutral-400">{label}</p>
      <div className="space-y-1">
        {["running", "sleeping", "stopped"].map((k) => {
          const item = payload.find((p: any) => p.dataKey === k);
          return (
            <div key={k} className="flex items-center gap-3 text-[11px]">
              <span className="h-0.5 w-3 rounded-full" style={{ background: COLORS[k] }} />
              <span className="flex-1 text-neutral-400">{LABELS[k]}</span>
              <span className="font-semibold tabular-nums text-white">{item?.value ?? 0}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function SandboxActivityChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={DATA} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
        <CartesianGrid stroke="#1A1A1A" vertical={false} />
        <XAxis
          dataKey="t"
          tick={{ fill: "#525252", fontSize: 11 }}
          tickLine={false}
          axisLine={{ stroke: "#262626" }}
          interval={3}
          tickMargin={10}
        />
        <YAxis
          domain={[0, 12]}
          ticks={[0, 4, 8, 12]}
          tick={{ fill: "#525252", fontSize: 11 }}
          tickLine={false}
          axisLine={false}
          width={40}
        />
        <Tooltip content={<ChartTooltip />} cursor={{ stroke: "#404040", strokeWidth: 1 }} />
        <Line type="monotone" dataKey="sleeping" stroke={SLEEPING} strokeWidth={1.5} dot={false} activeDot={{ r: 3 }} />
        <Line type="monotone" dataKey="running" stroke={RUNNING} strokeWidth={1.5} dot={false} activeDot={{ r: 3 }} />
        <Line type="monotone" dataKey="stopped" stroke={STOPPED} strokeWidth={1.5} dot={false} activeDot={{ r: 3 }} />
      </LineChart>
    </ResponsiveContainer>
  );
}
