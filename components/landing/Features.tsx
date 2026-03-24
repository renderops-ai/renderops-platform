"use client";

import { motion } from "framer-motion";

// ─── Card visuals ─────────────────────────────────────────────────────────────

function IsolationVisual() {
  return (
    <div className="relative flex items-center justify-center w-full h-full">
      {[40, 26, 14].map((inset, i) => (
        <div
          key={i}
          className="absolute rounded-lg border border-dashed border-zinc-600 transition-transform duration-300 group-hover:scale-105"
          style={{
            inset,
            opacity: 0.25 + i * 0.3,
            transitionDelay: `${i * 50}ms`,
          }}
        />
      ))}
      <svg
        viewBox="0 0 24 24"
        className="relative z-10 h-8 w-8 text-accent"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
        />
      </svg>
    </div>
  );
}

function SpeedometerVisual() {
  const r = 52;
  const cx = 80, cy = 84;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const startAngle = 215;
  const endAngle   = 325;
  const accentEnd  = startAngle + 24;

  const pt = (angle: number, radius = r) => ({
    x: cx + radius * Math.cos(toRad(angle)),
    y: cy + radius * Math.sin(toRad(angle)),
  });

  const arcPath = (a1: number, a2: number) => {
    const s = pt(a1);
    const e = pt(a2);
    return `M ${s.x} ${s.y} A ${r} ${r} 0 0 1 ${e.x} ${e.y}`;
  };

  const needleTip = pt(accentEnd);
  const needleBase = pt(accentEnd, r - 12);

  return (
    <div className="relative flex items-center justify-center w-full h-full">
      <svg viewBox="0 0 160 130" className="w-40 h-32">
        {/* Track */}
        <path
          d={arcPath(startAngle, endAngle)}
          fill="none"
          stroke="#3f3f46"
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Accent arc — animates pathLength on scroll */}
        <motion.path
          d={arcPath(startAngle, accentEnd)}
          fill="none"
          stroke="#22d3ee"
          strokeWidth="4"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
        />
        {/* Needle */}
        <motion.line
          x1={needleBase.x} y1={needleBase.y}
          x2={needleTip.x}  y2={needleTip.y}
          stroke="#22d3ee"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ delay: 0.6, duration: 0.3 }}
        />
        {/* Label */}
        <motion.text
          x={cx} y={cy + 26}
          textAnchor="middle"
          fill="#22d3ee"
          fontSize="13"
          fontFamily="monospace"
          fontWeight="600"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ delay: 0.5, duration: 0.4 }}
        >
          82ms avg
        </motion.text>
      </svg>
    </div>
  );
}

function RuntimeVisual() {
  const langs = ["py", "node", "bash", "go"];
  return (
    <div className="flex flex-col items-center justify-center gap-5 w-full h-full">
      <div className="flex items-center gap-3">
        {langs.map((lang, i) => (
          <motion.div
            key={lang}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ delay: i * 0.1, duration: 0.3 }}
            className="flex items-center justify-center w-10 h-10 rounded-md border border-zinc-700 bg-elevated font-mono text-[11px] font-bold uppercase tracking-wide text-tertiary transition-colors duration-150 group-hover:border-zinc-500 group-hover:text-primary"
          >
            {lang}
          </motion.div>
        ))}
      </div>
      <motion.span
        className="font-mono text-[11px] text-zinc-600"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.6 }}
        transition={{ delay: 0.4, duration: 0.4 }}
      >
        $ compyler run --runtime python3
      </motion.span>
    </div>
  );
}

function SessionVisual() {
  const steps = [
    { code: 'session.run("x = 42")',     out: null },
    { code: 'session.run("print(x)")',   out: "→ 42" },
  ];
  return (
    <div className="flex flex-col items-center justify-center gap-3 w-full h-full px-6">
      {steps.map((step, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ delay: i * 0.2, duration: 0.35 }}
          className="w-full"
        >
          <div className="flex items-center justify-between rounded-md border border-zinc-800 bg-elevated px-3 py-2">
            <span className="font-mono text-[11px] text-secondary">{step.code}</span>
            {step.out && (
              <motion.span
                className="font-mono text-[11px] text-accent ml-3 shrink-0"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ delay: 0.5, duration: 0.3 }}
              >
                {step.out}
              </motion.span>
            )}
          </div>
          {i < steps.length - 1 && (
            <div className="flex justify-center my-1">
              <div className="w-px h-3 bg-zinc-700" />
            </div>
          )}
        </motion.div>
      ))}
      <motion.span
        className="font-mono text-[10px] text-zinc-600 mt-1"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ delay: 0.7, duration: 0.3 }}
      >
        variables persist across calls
      </motion.span>
    </div>
  );
}

function MetricsVisual() {
  const rows = [
    { label: "P50", value: "82ms",  pct: 40 },
    { label: "P95", value: "150ms", pct: 70 },
    { label: "P99", value: "200ms", pct: 90 },
  ];
  return (
    <div className="flex flex-col justify-center gap-3 w-full h-full px-6">
      {rows.map((row, i) => (
        <motion.div
          key={row.label}
          className="flex items-center gap-3"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ delay: i * 0.15, duration: 0.3 }}
        >
          <span className="font-mono text-[11px] text-tertiary w-6 shrink-0">{row.label}</span>
          <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-accent"
              initial={{ width: 0 }}
              whileInView={{ width: `${row.pct}%` }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ delay: i * 0.15 + 0.2, duration: 0.5, ease: "easeOut" }}
            />
          </div>
          <span className="font-mono text-[11px] text-accent w-12 text-right shrink-0">{row.value}</span>
        </motion.div>
      ))}
      <motion.div
        className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-800"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ delay: 0.6, duration: 0.3 }}
      >
        <span className="font-mono text-[10px] text-tertiary">success rate</span>
        <span className="font-mono text-[10px] text-success">99.2%</span>
      </motion.div>
    </div>
  );
}

function PoolVisual() {
  const vms = [0, 1, 2];
  return (
    <div className="flex flex-col items-center justify-center gap-4 w-full h-full">
      <div className="flex items-center gap-3">
        {vms.map((i) => (
          <motion.div
            key={i}
            className="flex flex-col items-center gap-1.5"
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ delay: i * 0.15, duration: 0.35 }}
          >
            <div className="w-10 h-10 rounded-md border border-zinc-700 bg-elevated flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-accent" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 14.25h13.5m-13.5 0a3 3 0 0 1-3-3m3 3a3 3 0 0 0 3 3h7.5a3 3 0 0 0 3-3m-13.5 0V11.25a3 3 0 0 1 3-3h7.5a3 3 0 0 1 3 3v3m-16.5-3h19.5" />
              </svg>
            </div>
            <motion.div
              className="w-1.5 h-1.5 rounded-full bg-success"
              animate={{ opacity: [1, 0.3, 1] }}
              transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.4 }}
            />
          </motion.div>
        ))}
      </div>
      <motion.span
        className="font-mono text-[11px] text-zinc-600"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.5 }}
        transition={{ delay: 0.5, duration: 0.3 }}
      >
        pre-warmed · ready to execute
      </motion.span>
    </div>
  );
}

// ─── Feature data (grounded in the actual repo) ───────────────────────────────

const features = [
  {
    title: "Firecracker microVM Isolation",
    description:
      "Every execution runs in its own KVM-backed Firecracker microVM. cgroup v2 enforces CPU and memory limits per request. VMs are destroyed after use — never reused.",
    visual: <IsolationVisual />,
  },
  {
    title: "Sub-100ms Execution",
    description:
      "A snapshot template is created at startup — all pool VMs restore from it. Python executes in ~82ms end-to-end. Cold starts are pooled away from your critical path.",
    visual: <SpeedometerVisual />,
  },
  {
    title: "Python, Node.js, Bash & Go",
    description:
      "Four runtimes out of the box. Python and Node.js run via a persistent kernel bridge — the interpreter is already warm inside the VM before your code arrives.",
    visual: <RuntimeVisual />,
  },
  {
    title: "Persistent Sessions",
    description:
      "Create a session VM where variables survive across multiple run() calls. Free tier: 5 min idle / 2h max. Pro: 15 min idle / 24h max. State lives in RAM.",
    visual: <SessionVisual />,
  },
  {
    title: "Execution Metrics",
    description:
      "Every run is tracked in a ring buffer of the last 1,000 executions. Query /metrics for P50, P95, P99 latency, success rate, queue depth, and active VM count.",
    visual: <MetricsVisual />,
  },
  {
    title: "Pre-warmed VM Pool",
    description:
      "VMs are booted and kernel-bridged before your request arrives. The pool replenishes automatically after each execution — your workload never waits for a cold start.",
    visual: <PoolVisual />,
  },
];

// ─── Card + section variants ──────────────────────────────────────────────────

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export function Features() {
  return (
    <section className="px-6 pt-8 pb-32">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-6xl text-center"
      >
        <p className="font-mono text-xs tracking-[0.2em] uppercase text-accent mb-4">
          [ Features ]
        </p>
        <h2 className="text-3xl font-semibold tracking-tight text-primary sm:text-4xl lg:text-5xl">
          Built for Machines.<br />
          Controlled by You.
        </h2>
      </motion.div>

      {/* Grid */}
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.09 } } }}
        className="mx-auto mt-16 max-w-6xl grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        {features.map((f) => (
          <motion.div
            key={f.title}
            variants={cardVariants}
            className="group rounded-xl border border-zinc-800/50 bg-surface overflow-hidden transition-colors duration-200 hover:border-zinc-700"
          >
            {/* Visual zone */}
            <div className="relative h-[160px] lg:h-[200px] bg-elevated flex items-center justify-center overflow-hidden">
              {f.visual}
            </div>

            {/* Text zone */}
            <div className="p-6">
              <h3 className="font-mono text-sm font-medium tracking-wide text-primary">
                {f.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary">
                {f.description}
              </p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
