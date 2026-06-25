// Bottom system status bar under the main content area.
export function StatusBar() {
  return (
    <footer className="flex h-10 shrink-0 items-center justify-between border-t border-neutral-800 bg-black px-5 font-mono text-[11px] text-neutral-500">
      <div className="flex items-center gap-2">
        <span>renderops</span>
        <span className="text-neutral-700">·</span>
        <span>team/ethereal</span>
        <span className="text-neutral-700">·</span>
        <span>us-east-1</span>
      </div>
      <div className="flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
        <span className="tracking-wide text-neutral-400">ALL SYSTEMS NORMAL</span>
      </div>
    </footer>
  );
}
