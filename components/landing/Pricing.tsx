"use client";

import { useState } from "react";
import { motion } from "framer-motion";

// ─── Icons ────────────────────────────────────────────────────────────────────

function IconCPU() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12H3m18 0h-1.5m-15 3.75H3m18 0h-1.5M8.25 19.5V21M12 3v1.5m0 15V21m3.75-18v1.5m0 15V21m-9-1.5h10.5a2.25 2.25 0 0 0 2.25-2.25V6.75a2.25 2.25 0 0 0-2.25-2.25H6.75A2.25 2.25 0 0 0 4.5 6.75v10.5a2.25 2.25 0 0 0 2.25 2.25Zm.75-12h9v9h-9v-9Z" />
    </svg>
  );
}

function IconMemory() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 2.625c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
    </svg>
  );
}

function IconStorage() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 8.25h15m-16.5 7.5h15m-1.8-13.5-3.9 19.5m-2.1-19.5-3.9 19.5" />
    </svg>
  );
}

function IconCheck() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-success" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
    </svg>
  );
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const plans = [
  {
    name: "Free",
    price: "$0",
    period: "forever",
    description: "For exploring and prototyping.",
    highlight: false,
    specs: {
      vcpu: "0.5 vCPU",
      memory: "512 MiB RAM",
      storage: "5 GiB storage",
    },
    limits: [
      "100 executions / month",
      "5 min idle session timeout",
      "2h max session duration",
      "Python, Node.js, Bash, Go",
      "Community support",
    ],
    cta: "Start for free",
  },
  {
    name: "Pro",
    price: "$29",
    period: "per month",
    description: "For teams building production workloads.",
    highlight: true,
    specs: {
      vcpu: "2 vCPU",
      memory: "4 GiB RAM",
      storage: "20 GiB storage",
    },
    limits: [
      "Unlimited executions",
      "15 min idle session timeout",
      "24h max session duration",
      "Python, Node.js, Bash, Go",
      "Priority support",
    ],
    cta: "Get started",
  },
];

const meterRates = {
  perHour: [
    { icon: <IconCPU />,     label: "Compute", unit: "vCPU", rate: "$0.0504/h",     note: null },
    { icon: <IconMemory />,  label: "Memory",  unit: "GiB",  rate: "$0.0162/h",     note: null },
    { icon: <IconStorage />, label: "Storage", unit: "GiB",  rate: "$0.000108/h",   note: "first 5 GiB free" },
  ],
  perSecond: [
    { icon: <IconCPU />,     label: "Compute", unit: "vCPU", rate: "$0.000014/s",   note: null },
    { icon: <IconMemory />,  label: "Memory",  unit: "GiB",  rate: "$0.0000045/s",  note: null },
    { icon: <IconStorage />, label: "Storage", unit: "GiB",  rate: "$0.00000003/s", note: "first 5 GiB free" },
  ],
};

// ─── Animation variants ───────────────────────────────────────────────────────

const meterContainerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const meterRowVariants = {
  hidden:   { opacity: 0, x: -8 },
  visible:  { opacity: 1, x: 0, transition: { duration: 0.35 } },
};

// ─── Sub-components ───────────────────────────────────────────────────────────

function SpecBadge({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-zinc-800 bg-elevated px-3 py-2">
      <span className="text-tertiary">{icon}</span>
      <span className="font-mono text-xs text-secondary">{label}</span>
    </div>
  );
}

function MeterRow({
  icon,
  label,
  unit,
  rate,
  note,
}: {
  icon: React.ReactNode;
  label: string;
  unit: string;
  rate: string;
  note: string | null;
}) {
  return (
    <motion.div
      variants={meterRowVariants}
      className="flex items-center justify-between py-5 border-b border-dashed border-zinc-800 last:border-0"
    >
      <div className="flex items-center gap-2.5">
        <span className="text-secondary">{icon}</span>
        <div>
          <span className="font-mono text-sm text-primary font-medium">{label}</span>
          <div className="font-mono text-xs text-tertiary">{unit}</div>
        </div>
      </div>
      <div className="text-right">
        <div className="font-mono text-sm text-accent font-semibold">{rate}</div>
        {note && <div className="font-mono text-[11px] text-tertiary mt-0.5">*{note}</div>}
      </div>
    </motion.div>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────

export function Pricing() {
  const [billingInterval, setBillingInterval] = useState<"perHour" | "perSecond">("perHour");

  return (
    <section className="px-6 py-24 md:py-32">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">
            <span className="text-primary">Simple Pricing.</span>
            <br />
            <span className="text-tertiary">Pay only for what you use.</span>
          </h2>
          <p className="mt-5 max-w-xl text-base text-secondary leading-relaxed">
            Start free. Scale when you need to. Every plan includes instant Firecracker microVM sandboxes with sub-100ms cold starts.
          </p>
        </motion.div>

        {/* Plan cards */}
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-2 max-w-3xl">
          {plans.map((plan, i) => (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: i * 0.1, duration: 0.45 }}
              className={`relative rounded-xl border overflow-hidden flex flex-col ${
                plan.highlight
                  ? "border-accent/40 bg-surface shadow-[0_0_40px_-12px_rgba(34,211,238,0.15)]"
                  : "border-zinc-800 bg-surface"
              }`}
            >
              {plan.highlight && (
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-accent/60 to-transparent" />
              )}

              <div className="p-6 flex flex-col gap-5 flex-1">
                {/* Name + badge */}
                <div>
                  <div className="flex items-center justify-between">
                    <span className={`font-mono text-xs font-semibold uppercase tracking-widest ${plan.highlight ? "text-accent" : "text-tertiary"}`}>
                      {plan.name}
                    </span>
                    {plan.highlight && (
                      <span className="font-mono text-[10px] uppercase tracking-widest text-accent border border-accent/30 bg-accent/10 rounded-full px-2.5 py-0.5">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <div className="mt-3 flex items-baseline gap-2">
                    <span className="text-4xl font-semibold tracking-tight text-primary">{plan.price}</span>
                    <span className="font-mono text-xs text-tertiary">{plan.period}</span>
                  </div>
                  <p className="mt-2 text-sm text-secondary">{plan.description}</p>
                </div>

                {/* Spec badges */}
                <div className="grid grid-cols-1 gap-2">
                  <SpecBadge icon={<IconCPU />}     label={plan.specs.vcpu} />
                  <SpecBadge icon={<IconMemory />}  label={plan.specs.memory} />
                  <SpecBadge icon={<IconStorage />} label={plan.specs.storage} />
                </div>

                <div className="border-t border-zinc-800 my-1" />

                {/* Feature list */}
                <ul className="flex flex-col gap-2.5">
                  {plan.limits.map((item) => (
                    <li key={item} className="flex items-center gap-2.5">
                      <IconCheck />
                      <span className="text-sm text-secondary">{item}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <div className="mt-auto pt-2">
                  <button
                    className={`w-full rounded-lg py-2.5 font-mono text-sm font-semibold transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:ring-offset-2 focus-visible:ring-offset-base ${
                      plan.highlight
                        ? "bg-accent text-accent-text hover:bg-accent-hover"
                        : "border border-zinc-700 text-secondary hover:border-zinc-500 hover:text-primary"
                    }`}
                  >
                    {plan.cta}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Pay-as-you-go meter pricing */}
        <div className="mt-24 grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-start">

          {/* Left: copy */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5 }}
          >
            <h3 className="text-3xl font-semibold tracking-tight md:text-4xl">
              <span className="text-primary">Instant Sandboxes.</span>
              <br />
              <span className="text-tertiary">Pay-as-You-Go.</span>
            </h3>
            <p className="mt-5 text-base text-secondary leading-relaxed max-w-sm">
              Spin up sandboxes in milliseconds and shut them down just as fast.
              Use what you need, when you need it.{" "}
              <span className="text-accent font-medium">$200 in free compute included</span> on Pro.
            </p>
            <p className="mt-4 text-sm text-tertiary leading-relaxed max-w-sm">
              Metered billing is billed per second. You are only charged for the exact duration your sandbox is running — no rounding, no minimums.
            </p>
          </motion.div>

          {/* Right: rate table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="rounded-xl border border-zinc-800 bg-surface overflow-hidden"
          >
            {/* Toggle */}
            <div className="flex items-center gap-1 p-4 border-b border-zinc-800">
              {(["perHour", "perSecond"] as const).map((interval) => (
                <button
                  key={interval}
                  onClick={() => setBillingInterval(interval)}
                  className={`rounded-md px-3.5 py-1.5 font-mono text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
                    billingInterval === interval
                      ? "bg-elevated text-primary border border-zinc-700"
                      : "border border-transparent text-tertiary hover:text-secondary"
                  }`}
                >
                  {interval === "perHour" ? "Per Hour" : "Per Second"}
                </button>
              ))}
            </div>

            {/* Rows */}
            <motion.div
              className="px-6"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              variants={meterContainerVariants}
            >
              {meterRates[billingInterval].map((row) => (
                <MeterRow key={row.label} {...row} />
              ))}
            </motion.div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
