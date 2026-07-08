import type { BillingSummary } from "@/lib/actions/billing";

function formatUsd(value: number, fractionDigits = 2) {
  return `$${value.toFixed(fractionDigits)}`;
}

function planLabel(tier: string) {
  if (tier === "payg") return "Pay-as-you-go";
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

      {/* Current plan */}
      <SectionLabel className="mt-8">Current plan</SectionLabel>
      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950 p-6">
        <div className="flex items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-[17px] font-semibold capitalize text-white">{planLabel(data.tier)}</h2>
              <span className="rounded border border-green-500/30 bg-green-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-green-500">Active</span>
            </div>
            <p className="mt-1.5 text-[13px] text-neutral-400">
              <span className="font-semibold text-white">{formatUsd(data.rateUsdPerHour, 3)}</span> / sandbox-hr · sleeping sandboxes bill at 25%
            </p>
          </div>
          <button className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-neutral-700 px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-neutral-900">
            <UsersIcon /> Manage Plan
          </button>
        </div>
        <div className="mt-6 grid grid-cols-4 gap-6 border-t border-neutral-800 pt-6">
          <MeterCell label="Concurrent sandboxes" value={`${data.maxSessions.toLocaleString()} (limit can be raised)`} />
          <MeterCell label="Memory" value="Up to 16 GB · GPU on demand" />
          <MeterCell label="Metering" value="Per-second" />
          <MeterCell label="Support" value="Email · 99.9% SLA" />
        </div>
      </div>

      {/* Spend / forecast */}
      <SectionLabel className="mt-8">Usage this cycle</SectionLabel>
      <div className="mt-4 grid grid-cols-2 gap-4">
        <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-5">
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-500">Current spend ({data.currentMonthLabel})</span>
          <div className="mt-4 text-[36px] font-semibold leading-none text-white tabular-nums">{formatUsd(data.monthSpendUsd)}</div>
          <p className="mt-3 text-[12px] text-neutral-500">next invoice {data.nextInvoiceDate || "on the 1st"}</p>
        </div>
        <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-5">
          <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-500">Forecast ({data.currentMonthLabel})</span>
          <div className="mt-4 text-[36px] font-semibold leading-none text-white tabular-nums">{formatUsd(data.forecastUsd, 0)}</div>
          <p className="mt-3 text-[12px]">
            <span className={data.hasData ? "text-neutral-400" : "text-neutral-500"}>
              {data.hasData ? "Based on month-to-date usage" : "No usage yet this month"}
            </span>
          </p>
        </div>
      </div>

      {/* Payment method */}
      <SectionLabel className="mt-8">Payment method</SectionLabel>
      <div className="mt-4 flex items-center gap-4 rounded-xl border border-neutral-800 bg-neutral-950 px-5 py-4">
        <span className="grid h-9 w-12 shrink-0 place-items-center rounded-md border border-neutral-800 bg-neutral-900 text-neutral-400"><CardIcon /></span>
        <div className="flex-1">
          <div className="text-[14px] font-medium text-white">Visa ending 4421</div>
          <div className="mt-0.5 text-[12px] text-neutral-500">Expires 08/28 · default payment method</div>
        </div>
        <button className="rounded-lg border border-neutral-700 px-3.5 py-2 text-[13px] text-white hover:bg-neutral-900 transition-colors">Update</button>
      </div>

      {/* Invoices */}
      <SectionLabel className="mt-8">Invoices</SectionLabel>
      <div className="mt-4 overflow-hidden rounded-xl border border-neutral-800">
        <table className="w-full">
          <thead>
            <tr className="border-b border-neutral-800 bg-neutral-950 text-left">
              {["Invoice", "Period", "Amount", "Status"].map((h, i) => (
                <th key={h} className={`px-5 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-neutral-500 ${i >= 2 ? "text-right" : ""}`}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              ["INV-0231", "May 2026", "$96.41"],
              ["INV-0198", "Apr 2026", "$73.18"],
              ["INV-0164", "Mar 2026", "$41.62"],
            ].map(([invoice, period, amount]) => (
              <tr key={invoice} className="border-b border-neutral-900 bg-black last:border-0">
                <td className="px-5 py-3.5 text-[14px] text-white">{invoice}</td>
                <td className="px-5 py-3.5 text-[14px] text-neutral-400">{period}</td>
                <td className="px-5 py-3.5 text-right text-[14px] tabular-nums text-white">{amount}</td>
                <td className="px-5 py-3.5 text-right">
                  <span className="inline-flex items-center gap-2 text-[13px] text-green-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500" /> paid
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SectionLabel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <p className={`text-[10px] font-bold uppercase tracking-[0.1em] text-neutral-500 ${className}`}>{children}</p>;
}

function MeterCell({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[12px] text-neutral-500">{label}</p>
      <p className="mt-2 text-[13px] font-medium text-white">{value}</p>
    </div>
  );
}

function UsersIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 0 0 3.741-.479 3 3 0 0 0-4.682-2.72m.94 3.198.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0 1 12 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 0 1 6 18.719m12 0a5.971 5.971 0 0 0-.941-3.197m0 0A5.995 5.995 0 0 0 12 12.75a5.995 5.995 0 0 0-5.058 2.772m0 0a3 3 0 0 0-4.681 2.72 8.986 8.986 0 0 0 3.74.477m.94-3.197a5.971 5.971 0 0 0-.94 3.197M15 6.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Zm-13.5 0a2.25 2.25 0 1 1-4.5 0 2.25 2.25 0 0 1 4.5 0Z" /></svg>;
}

function CardIcon() {
  return <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" /></svg>;
}
