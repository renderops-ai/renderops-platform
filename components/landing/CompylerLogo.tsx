"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── C-shape definition ───────────────────────────────────────────────────────
// 4×4 grid. true = active (amber), false = ghost (near-invisible)
const C_SHAPE = [
  true,  true,  true,  false,
  true,  false, false, false,
  true,  false, false, false,
  true,  true,  true,  false,
];

// Indices of active cells in scan order (top-left → bottom-left)
const SCAN_ORDER = [0, 1, 2, 4, 8, 12, 13, 14];

// ─── PixelC ───────────────────────────────────────────────────────────────────

interface PixelCProps {
  size?: number;   // overall grid size in px
  gap?: number;
  rx?: number;
  isAnimating?: boolean; // controlled by parent during loader
}

export function PixelC({ size = 28, gap = 2.5, rx = 2, isAnimating = false }: PixelCProps) {
  const [hovered, setHovered] = useState(false);
  const cellSize = (size - gap * 3) / 4;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(4, ${cellSize}px)`,
        gridTemplateRows: `repeat(4, ${cellSize}px)`,
        gap: `${gap}px`,
        width: `${size}px`,
        height: `${size}px`,
        flexShrink: 0,
      }}
    >
      {C_SHAPE.map((active, i) => {
        const scanPos = SCAN_ORDER.indexOf(i);
        const isActive = active;

        return (
          <div
            key={i}
            style={{
              borderRadius: `${rx}px`,
              background: isActive ? "#22d3ee" : "rgba(34,211,238,0.08)",
              // hover scan flash on active cells only
              animation:
                (hovered || isAnimating) && isActive
                  ? `scanFlash 0.55s steps(1) both`
                  : undefined,
              animationDelay:
                (hovered || isAnimating) && isActive
                  ? `${scanPos * 45}ms`
                  : undefined,
            }}
          />
        );
      })}
    </div>
  );
}

// ─── CompylerLogo (navbar size) ───────────────────────────────────────────────

export function CompylerLogo() {
  return (
    <div className="flex items-center gap-[10px] cursor-pointer select-none group">
      <PixelC size={26} gap={2.5} rx={2} />
      <span
        style={{
          fontFamily: "var(--font-dm-sans), ui-sans-serif, sans-serif",
          fontWeight: 600,
          fontSize: "15px",
          letterSpacing: "-0.01em",
          color: "#eeebe4",
          lineHeight: 1,
        }}
      >
        <span style={{ color: "#22d3ee" }}>R</span>enderOps
      </span>
    </div>
  );
}

// ─── PageLoader ───────────────────────────────────────────────────────────────
// Phase 1 (0–700ms):   all 16 cells blink on — full amber square
// Phase 2 (820–1380ms): ghost cells dissolve out → C revealed
// Phase 3 (1380ms+):   wordmark slides in
// Phase 4 (2100ms):    overlay fades out

interface CellState {
  opacity: number;
  scale: number;
  background: string;
}

const GHOST_IDX    = [3, 5, 6, 7, 9, 10, 11, 15];
const DISSOLVE_ORDER = [15, 11, 7, 10, 6, 9, 5, 3];

const PHASE1_STEP  = 40;
const PHASE2_START = 820;
const PHASE2_STEP  = 55;
const PHASE3_START = 1380;
const PHASE4_START = 2150;

export function PageLoader({ onDone }: { onDone?: () => void }) {
  const [visible, setVisible] = useState(true);
  const [wmVisible, setWmVisible] = useState(false);
  const [cells, setCells] = useState<CellState[]>(
    Array(16).fill({ opacity: 0, scale: 0.6, background: "#22d3ee" })
  );

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    // Phase 1: blink all 16 cells on
    for (let i = 0; i < 16; i++) {
      timers.push(
        setTimeout(() => {
          setCells((prev) => {
            const next = [...prev];
            next[i] = { opacity: 1, scale: 1, background: "#22d3ee" };
            return next;
          });
        }, i * PHASE1_STEP)
      );
    }

    // Phase 2: dissolve ghost cells
    DISSOLVE_ORDER.forEach((idx, i) => {
      timers.push(
        setTimeout(() => {
          setCells((prev) => {
            const next = [...prev];
            next[idx] = { opacity: 0.07, scale: 1, background: "rgba(34,211,238,0.5)" };
            return next;
          });
        }, PHASE2_START + i * PHASE2_STEP)
      );
    });

    // Phase 2 end: snap ghosts to final state
    const phase2End = PHASE2_START + DISSOLVE_ORDER.length * PHASE2_STEP + 250;
    timers.push(
      setTimeout(() => {
        setCells((prev) => {
          const next = [...prev];
          GHOST_IDX.forEach((idx) => {
            next[idx] = { opacity: 1, scale: 1, background: "rgba(34,211,238,0.08)" };
          });
          return next;
        });
      }, phase2End)
    );

    // Phase 3: wordmark in
    timers.push(setTimeout(() => setWmVisible(true), PHASE3_START));

    // Phase 4: fade out overlay
    timers.push(
      setTimeout(() => {
        setVisible(false);
        onDone?.();
      }, PHASE4_START)
    );

    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  const cellSize = 10;
  const gap      = 3.5;
  const rx       = 3;
  const gridSize = cellSize * 4 + gap * 3;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="fixed inset-0 z-[100] flex items-center justify-center"
          style={{ background: "#09090b" }}
        >
          <div className="flex items-center gap-4">
            {/* Pixel-C grid */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(4, ${cellSize}px)`,
                gridTemplateRows: `repeat(4, ${cellSize}px)`,
                gap: `${gap}px`,
                width: `${gridSize}px`,
                height: `${gridSize}px`,
                flexShrink: 0,
              }}
            >
              {cells.map((cell, i) => (
                <div
                  key={i}
                  style={{
                    borderRadius: `${rx}px`,
                    background: cell.background,
                    opacity: cell.opacity,
                    transform: `scale(${cell.scale})`,
                    transition:
                      cell.opacity > 0
                        ? "opacity 0.12s ease, transform 0.18s cubic-bezier(.34,1.56,.64,1), background 0.22s ease"
                        : "none",
                  }}
                />
              ))}
            </div>

            {/* Wordmark */}
            <motion.span
              initial={{ opacity: 0, x: -8 }}
              animate={wmVisible ? { opacity: 1, x: 0 } : { opacity: 0, x: -8 }}
              transition={{ duration: 0.45, ease: [0.25, 0.46, 0.45, 0.94] }}
              style={{
                fontFamily: "var(--font-dm-sans), ui-sans-serif, sans-serif",
                fontWeight: 600,
                fontSize: "26px",
                letterSpacing: "-0.01em",
                color: "#eeebe4",
                lineHeight: 1,
              }}
            >
              <span style={{ color: "#22d3ee" }}>R</span>enderOps
            </motion.span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
