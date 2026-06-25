"use client";

import { useEffect, useRef, useState } from "react";
import { BARS, N, MAX, shortTime } from "./logsData";

const H = 150; // bar area height in px
const INFO = "#404040";
const WARN = "#EAB308";
const ERROR = "#EF4444";
const SEL = "#3B82F6";

export type Range = { start: number; end: number };

export function LogHistogram({ range, onChange }: { range: Range; onChange: (r: Range) => void }) {
  const plotRef = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => setW(entries[0].contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pitch = w / N;

  function idxFromClientX(cx: number) {
    const rect = plotRef.current!.getBoundingClientRect();
    return Math.max(0, Math.min(N - 1, Math.floor((cx - rect.left) / pitch)));
  }

  const startDrag = (mode: "left" | "right" | "move") => (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const orig = { ...range };
    const startX = e.clientX;
    const move = (ev: PointerEvent) => {
      const idx = idxFromClientX(ev.clientX);
      if (mode === "left") onChange({ start: Math.min(idx, orig.end), end: orig.end });
      else if (mode === "right") onChange({ start: orig.start, end: Math.max(idx, orig.start) });
      else {
        const delta = Math.round((ev.clientX - startX) / pitch);
        const span = orig.end - orig.start;
        let ns = orig.start + delta;
        let ne = orig.end + delta;
        if (ns < 0) { ns = 0; ne = span; }
        if (ne > N - 1) { ne = N - 1; ns = N - 1 - span; }
        onChange({ start: ns, end: ne });
      }
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      document.body.style.userSelect = "";
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    document.body.style.userSelect = "none";
  };

  const selLeft = range.start * pitch;
  const selWidth = (range.end - range.start + 1) * pitch;

  return (
    <div className="flex select-none">
      {/* Y axis */}
      <div className="flex w-9 flex-col justify-between pr-2 text-right text-[10px] text-neutral-500" style={{ height: H }}>
        {["1k", "750", "500", "250", "0"].map((t) => <span key={t}>{t}</span>)}
      </div>

      <div className="flex-1">
        <div ref={plotRef} className="relative" style={{ height: H }}>
          {/* gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((g) => (
            <div key={g} className="absolute left-0 right-0 border-t border-neutral-900" style={{ top: g * H }} />
          ))}

          {/* bars */}
          <div className="absolute inset-0 flex items-end">
            {BARS.map((b, i) => {
              const inSel = i >= range.start && i <= range.end;
              return (
                <div key={i} className="flex h-full flex-1 flex-col justify-end px-[1px]">
                  <div style={{ height: (b.info / MAX) * H, background: INFO, opacity: inSel ? 1 : 0.85 }} />
                  <div style={{ height: (b.warn / MAX) * H, background: WARN, opacity: inSel ? 1 : 0.22 }} />
                  <div style={{ height: (b.error / MAX) * H, background: ERROR, opacity: inSel ? 1 : 0.22 }} />
                </div>
              );
            })}
          </div>

          {/* selection */}
          {w > 0 && (
            <div
              onPointerDown={startDrag("move")}
              className="absolute top-0 cursor-grab rounded-lg active:cursor-grabbing"
              style={{
                left: selLeft,
                width: selWidth,
                height: H,
                border: `2px solid ${SEL}`,
                background: "rgba(59,130,246,0.06)",
              }}
            >
              <Handle side="left" onPointerDown={startDrag("left")} />
              <Handle side="right" onPointerDown={startDrag("right")} />
            </div>
          )}
        </div>

        {/* X axis */}
        <div className="mt-2 flex text-[10px] text-neutral-500">
          {BARS.map((_, i) => (
            <span key={i} className="flex-1 text-center">
              {i % 5 === 0 ? shortTime(i) : ""}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Handle({ side, onPointerDown }: { side: "left" | "right"; onPointerDown: (e: React.PointerEvent) => void }) {
  return (
    <div
      onPointerDown={onPointerDown}
      className="absolute top-0 flex h-full w-3 cursor-ew-resize items-center justify-center"
      style={{ [side]: -7 } as React.CSSProperties}
    >
      <div className="h-8 w-1 rounded-full" style={{ background: SEL }} />
    </div>
  );
}
