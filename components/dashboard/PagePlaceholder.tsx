// Temporary body for dashboard screens that are designed but not yet built (Phase 1 shell).
export function PagePlaceholder({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="px-10 py-8">
      <h1 className="text-[30px] font-semibold text-white" style={{ letterSpacing: "-0.75px" }}>
        {title}
      </h1>
      <p className="mt-1 text-sm text-neutral-400">{subtitle}</p>
      <div className="mt-8 grid place-items-center rounded-xl border border-dashed border-neutral-800 py-24 text-center">
        <p className="text-sm text-neutral-500">This screen is designed — building it in an upcoming phase.</p>
      </div>
    </div>
  );
}
