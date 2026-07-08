"use client";

import { useState } from "react";

const IDLE_OPTIONS = ["after 5 min idle", "after 15 min idle", "after 30 min idle", "after 1 hour idle"];

export function LimitsScreen({ userEmail }: { userEmail: string }) {
  const [spendingLimit, setSpendingLimit] = useState("150");
  const [monthlyBudget, setMonthlyBudget] = useState("120");
  const [costAlerts, setCostAlerts] = useState(true);
  const [autoShutdown, setAutoShutdown] = useState(true);
  const [idleAfter, setIdleAfter] = useState("after 15 min idle");

  function reset() {
    setSpendingLimit("150");
    setMonthlyBudget("120");
    setCostAlerts(true);
    setAutoShutdown(true);
    setIdleAfter("after 15 min idle");
  }

  return (
    <div className="px-10 py-8">
      <div className="max-w-[880px]">
        <h1 className="text-[30px] font-semibold text-white" style={{ letterSpacing: "-0.75px" }}>Limits</h1>
        <p className="mt-1 text-[14px] text-neutral-400">
          Hard stops and alerts so a runaway agent never becomes a surprise invoice.
        </p>

        <div className="mt-7 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
          <LimitSection
            title="Spending limit"
            description="All sandboxes stop when monthly spend reaches this amount. Nothing new can start until the next cycle."
            action={<MoneyInput value={spendingLimit} onChange={setSpendingLimit} />}
          />
          <LimitSection
            title="Monthly budget"
            description={'A soft target used for forecasts and the "% of budget" indicators. Nothing stops at this number.'}
            action={<MoneyInput value={monthlyBudget} onChange={setMonthlyBudget} />}
          />
          <LimitSection
            title="Cost alerts"
            description={<>Email <span className="text-neutral-300">{userEmail || "your email"}</span> at 50%, 80%, and 100% of budget.</>}
            action={<Toggle checked={costAlerts} onChange={setCostAlerts} label="Cost alerts" />}
          />
          <LimitSection
            title="Auto shutdown"
            description="Put idle sandboxes to sleep automatically. Sleeping sandboxes bill at 25% of the running rate."
            last
            action={
              <div className="flex items-center gap-3">
                <div className="relative">
                  <select
                    value={idleAfter}
                    onChange={(e) => setIdleAfter(e.target.value)}
                    disabled={!autoShutdown}
                    className="h-9 appearance-none rounded-lg border border-neutral-800 bg-black pl-3 pr-9 text-[13px] font-medium text-white outline-none transition-colors hover:border-neutral-700 disabled:opacity-45"
                  >
                    {IDLE_OPTIONS.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500">
                    <ChevronDownIcon />
                  </span>
                </div>
                <Toggle checked={autoShutdown} onChange={setAutoShutdown} label="Auto shutdown" />
              </div>
            }
          />
        </div>

        {/* Forecast warning */}
        <div className="mt-6 flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-[13px] leading-6 text-neutral-300">
          <span className="mt-0.5 shrink-0 text-amber-500">
            <AlertIcon />
          </span>
          <p>
            This month&apos;s forecast (<strong className="font-semibold text-white">$231</strong>) is above your{" "}
            <strong className="font-semibold text-white">${monthlyBudget}</strong> budget. With the current spending limit,
            sandboxes would stop around <strong className="font-semibold text-white">Jun 24</strong>.
          </p>
        </div>

        <div className="mt-6 flex gap-3">
          <button className="rounded-lg bg-white px-4 py-2 text-[13px] font-semibold text-black transition-colors hover:bg-neutral-200">
            Save changes
          </button>
          <button
            onClick={reset}
            className="rounded-lg border border-neutral-700 px-4 py-2 text-[13px] font-medium text-white transition-colors hover:bg-neutral-900"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

function LimitSection({
  title,
  description,
  action,
  last = false,
}: {
  title: string;
  description: React.ReactNode;
  action?: React.ReactNode;
  last?: boolean;
}) {
  return (
    <section className={`flex items-start justify-between gap-8 px-6 py-5 ${last ? "" : "border-b border-neutral-800"}`}>
      <div className="max-w-[560px]">
        <h2 className="text-[15px] font-semibold text-white">{title}</h2>
        <p className="mt-1.5 text-[13px] leading-6 text-neutral-500">{description}</p>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </section>
  );
}

function MoneyInput({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  return (
    <div className="flex items-center gap-3">
      <label className="inline-flex h-9 w-[120px] items-center rounded-lg border border-neutral-800 bg-black focus-within:border-neutral-700">
        <span className="pl-3 text-[13px] text-neutral-500">$</span>
        <input
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/[^\d.]/g, ""))}
          className="h-full min-w-0 flex-1 bg-transparent px-2 text-right text-[14px] font-semibold tabular-nums text-white outline-none"
          inputMode="decimal"
        />
      </label>
      <span className="text-[11px] font-bold uppercase tracking-wide text-neutral-500">/ mo</span>
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (checked: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${checked ? "bg-emerald-500" : "bg-neutral-700"}`}
    >
      <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${checked ? "translate-x-[22px]" : "translate-x-0.5"}`} />
    </button>
  );
}

function ChevronDownIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" /></svg>;
}

function AlertIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" /></svg>;
}
