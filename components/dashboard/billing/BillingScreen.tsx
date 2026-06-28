import type { BillingSummary } from "@/lib/actions/billing";

function formatUsd(value: number, fractionDigits = 2) {
  return `$${value.toFixed(fractionDigits)}`;
}

function planLabel(tier: string) {
  if (tier === "payg") return "Pay-As-You-Go";
  return tier.replace(/[-_]/g, " ");
}

export function BillingScreen({ data }: { data: BillingSummary }) {
  return (
    <div className="px-10 py-8">
      {/* Header */}
      <div>
        <h1 className="text-[30px] font-semibold text-white" style={{ letterSpacing: "-0.75px" }}>Billing</h1>
        <p className="mt-1 text-[14px] text-neutral-400">You&apos;re billed per second of sandbox runtime, invoiced monthly.</p>
      </div>

      {/* Plans */}
      <div className="mt-7 grid grid-cols-2 gap-4">
        {/* Current plan */}
        <div className="rounded-xl border border-neutral-700 bg-neutral-950 p-6">
          <span className="rounded border border-green-500/30 bg-green-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-green-500">Current</span>
          <h2 className="mt-4 text-[15px] font-semibold capitalize text-white">{planLabel(data.tier)}</h2>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-[30px] font-semibold text-white">{formatUsd(data.rateUsdPerHour, 4)}</span>
            <span className="text-[13px] text-neutral-500">/sandbox-hr</span>
          </div>
          <p className="mt-2 text-[13px] text-neutral-400">Current rate configured for this plan.</p>
          <ul className="mt-5 space-y-2.5">
            {[
              `${formatUsd(data.freeUsdRemaining)} free credit remaining`,
              `${data.maxSessions.toLocaleString()} max sessions`,
              `${data.workers.toLocaleString()} workers`,
              `${data.poolSize.toLocaleString()} pool size`,
            ].map((f) => (
              <Feature key={f}>{f}</Feature>
            ))}
          </ul>
          <button className="mt-6 w-full rounded-lg border border-neutral-700 py-2.5 text-[13px] font-medium text-white hover:bg-neutral-900 transition-colors">Manage plan</button>
        </div>

        {/* Rate details */}
        <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-6">
          <h2 className="text-[15px] font-semibold text-white">Metering</h2>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-[30px] font-semibold text-white">{formatUsd(data.rateUsdPerSec, 8)}</span>
            <span className="text-[13px] text-neutral-500">/second</span>
          </div>
          <p className="mt-2 text-[13px] text-neutral-400">Your invoice uses the recorded charge for each execution.</p>
          <ul className="mt-5 space-y-2.5">
            <li className="flex items-center justify-between">
              <Feature>{formatUsd(data.rateUsdPerHour, 4)} per sandbox-hour</Feature>
              <button className="rounded-md border border-neutral-700 px-2.5 py-1 text-[12px] text-neutral-300 hover:bg-neutral-900 transition-colors">Raise limit</button>
            </li>
            {["Per-second metering", "Month-to-date spend uses recorded execution charges", "Plan changes apply to future execution pricing"].map((f) => (
              <Feature key={f}>{f}</Feature>
            ))}
          </ul>
        </div>
      </div>

      {/* Spend / forecast */}
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-5">
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-500">Current spend ({data.currentMonthLabel})</span>
          <div className="mt-4 text-[36px] font-semibold leading-none text-white tabular-nums">{formatUsd(data.monthSpendUsd)}</div>
          <p className="mt-3 text-[12px] text-neutral-500">next invoice {data.nextInvoiceDate || "on the 1st"}</p>
        </div>
        <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-5">
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-500">Forecast ({data.currentMonthLabel})</span>
          <div className="mt-4 text-[36px] font-semibold leading-none text-white tabular-nums">{formatUsd(data.forecastUsd)}</div>
          <p className="mt-3 text-[12px]">
            <span className={data.hasData ? "text-neutral-400" : "text-neutral-500"}>
              {data.hasData ? "Based on month-to-date usage" : "No usage yet this month"}
            </span>
          </p>
        </div>
      </div>

      {/* Payment method */}
      <div className="mt-4 flex items-center gap-4 rounded-xl border border-neutral-800 bg-neutral-950 px-5 py-4">
        <span className="grid h-9 w-12 shrink-0 place-items-center rounded-md border border-neutral-800 bg-neutral-900 text-neutral-400"><Card /></span>
        <div className="flex-1">
          <div className="text-[14px] text-white">Payment method</div>
          <div className="text-[12px] text-neutral-500">Connect Stripe or your billing provider to show saved cards here.</div>
        </div>
        <button className="rounded-lg border border-neutral-700 px-3.5 py-2 text-[13px] text-white hover:bg-neutral-900 transition-colors">Update</button>
      </div>

      {/* Invoices */}
      <div className="mt-10">
        <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-500">Invoices</p>
        <div className="overflow-hidden rounded-xl border border-neutral-800">
          <table className="w-full">
            <thead>
              <tr className="border-b border-neutral-800 text-left">
                {["Invoice", "Period", "Amount", "Status"].map((h, i) => (
                  <th key={h} className={`px-5 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-500 ${i >= 2 ? "text-right" : ""}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={4} className="px-5 py-8 text-center text-[13px] text-neutral-500">
                  No invoices available yet.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Feature({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5 text-[13px] text-neutral-300">
      <svg viewBox="0 0 24 24" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-neutral-500" fill="none" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
      <span>{children}</span>
    </li>
  );
}

function Card() { return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" /></svg>; }
