"use client";

import { useState, useRef } from "react";
import { motion, useInView } from "framer-motion";

const MONO = "'Geist Mono', ui-monospace, monospace";
const BORDER = "rgba(255,255,255,0.10)";
const CARD_BG = "#080808";

/* ─── SVG Animations ─── */

function OrchestratorGrid({ hovered }: { hovered: boolean }) {
  const modules = [
    { id: "A", label: "AUTH",    w: 72, h: 36, fx: 36,  fy: 30,  sx: -60,  sy: 30,  delay: 0 },
    { id: "B", label: "ROUTER",  w: 80, h: 36, fx: 124, fy: 30,  sx: 124,  sy: -50, delay: 0.22 },
    { id: "C", label: "CACHE",   w: 72, h: 36, fx: 220, fy: 30,  sx: 340,  sy: 30,  delay: 0.44 },
    { id: "D", label: "EXEC",    w: 88, h: 44, fx: 36,  fy: 92,  sx: -60,  sy: 92,  delay: 0.66 },
    { id: "E", label: "SANDBOX", w: 96, h: 44, fx: 140, fy: 92,  sx: 140,  sy: 260, delay: 0.88 },
    { id: "F", label: "OUTPUT",  w: 76, h: 44, fx: 208, fy: 148, sx: 340,  sy: 148, delay: 1.10 },
    { id: "G", label: "QUEUE",   w: 80, h: 36, fx: 56,  fy: 155, sx: 56,   sy: 260, delay: 1.30 },
  ];
  const conns = [
    { x1: 108, y1: 48, x2: 124, y2: 48 },
    { x1: 204, y1: 48, x2: 220, y2: 48 },
    { x1: 72,  y1: 66, x2: 72,  y2: 92 },
    { x1: 124, y1: 114,x2: 140, y2: 114 },
    { x1: 236, y1: 114,x2: 236, y2: 148 },
    { x1: 136, y1: 167,x2: 140, y2: 167 },
  ];

  return (
    <svg width="320" height="210" viewBox="0 0 320 210" style={{ overflow: "hidden" }}>
      <defs>
        <linearGradient id="modGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={hovered ? "rgba(255,255,255,0.16)" : "rgba(255,255,255,0.09)"} />
          <stop offset="100%" stopColor={hovered ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.03)"} />
        </linearGradient>
      </defs>
      {[...Array(11)].map((_, i) => <line key={`gv${i}`} x1={i * 32} y1="0" x2={i * 32} y2="210" stroke="rgba(255,255,255,0.055)" strokeWidth="0.5" strokeDasharray="2 6" />)}
      {[...Array(7)].map((_, i) => <line key={`gh${i}`} x1="0" y1={i * 35} x2="320" y2={i * 35} stroke="rgba(255,255,255,0.055)" strokeWidth="0.5" strokeDasharray="2 6" />)}
      {conns.map((c, i) => (
        <motion.line key={`c${i}`} x1={c.x1} y1={c.y1} x2={c.x2} y2={c.y2}
          stroke={hovered ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.4)"}
          strokeWidth="1.5" strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 0.25, delay: 1.45 + i * 0.07 }}
        />
      ))}
      {conns.map((c, i) => (
        <motion.circle key={`lk${i}`} cx={c.x2} cy={c.y2} r="3"
          fill={hovered ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.6)"}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.4, 1], opacity: [0, 1, hovered ? 0.9 : 0.6] }}
          transition={{ duration: 0.3, delay: 1.48 + i * 0.07, ease: "backOut" }}
        />
      ))}
      {modules.map(m => (
        <motion.g key={m.id}
          initial={{ x: m.sx - m.fx, y: m.sy - m.fy, opacity: 0 }}
          animate={{ x: 0, y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 28, delay: m.delay, mass: 0.9 }}
        >
          <rect x={m.fx} y={m.fy} width={m.w} height={m.h} rx="3" fill="url(#modGrad)"
            stroke={hovered ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.32)"} strokeWidth="1" />
          <rect x={m.fx} y={m.fy} width={m.w} height="2" rx="1"
            fill={hovered ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.35)"} />
          <text x={m.fx + m.w / 2} y={m.fy + m.h / 2 + 1} textAnchor="middle" dominantBaseline="middle"
            fill={hovered ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.65)"}
            fontSize="7.5" fontFamily="'Geist Mono', monospace" letterSpacing="0.12em" fontWeight="500">
            {m.label}
          </text>
        </motion.g>
      ))}
      <motion.text x="160" y="197" textAnchor="middle"
        fill={hovered ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.38)"}
        fontSize="6.5" fontFamily="'Geist Mono', monospace" letterSpacing="0.15em"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.15, duration: 0.4 }}>
        SYSTEM ASSEMBLED · 7 MODULES LOCKED
      </motion.text>
    </svg>
  );
}

function ExecutionStreams({ hovered }: { hovered: boolean }) {
  const stages = [
    { label: "BUILD", x: 18 }, { label: "TEST", x: 86 },
    { label: "PKG", x: 154 }, { label: "LAUNCH", x: 222 },
  ];
  const dests = [
    { label: "US-EAST", x: 44, y: 155 },
    { label: "EU-WEST", x: 128, y: 155 },
    { label: "AP-SOUTH", x: 218, y: 155 },
  ];
  const pY = 88; const sW = 58; const sH = 30;

  return (
    <svg width="320" height="210" viewBox="0 0 320 210" style={{ overflow: "hidden" }}>
      <defs>
        <linearGradient id="pkgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="rgba(255,255,255,0)" />
          <stop offset="40%" stopColor="rgba(255,255,255,0.9)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>
      {[...Array(11)].map((_, i) => <line key={`gv${i}`} x1={i * 32} y1="0" x2={i * 32} y2="210" stroke="rgba(255,255,255,0.055)" strokeWidth="0.5" strokeDasharray="2 6" />)}
      {[...Array(7)].map((_, i) => <line key={`gh${i}`} x1="0" y1={i * 35} x2="320" y2={i * 35} stroke="rgba(255,255,255,0.055)" strokeWidth="0.5" strokeDasharray="2 6" />)}
      {/* Pipeline rail */}
      <rect x="18" y={pY + sH / 2 - 1} width="282" height="2" rx="1"
        fill={hovered ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.1)"} />
      {stages.map((s, i) => (
        <motion.g key={s.label} initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 20, delay: 0.15 + i * 0.22 }}>
          <rect x={s.x} y={pY} width={sW} height={sH} rx="3"
            fill={hovered ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.055)"}
            stroke={hovered ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.28)"} strokeWidth="1" />
          <rect x={s.x} y={pY} width={sW} height="2" rx="1"
            fill={hovered ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.25)"} />
          <text x={s.x + sW / 2} y={pY + sH / 2 + 1} textAnchor="middle" dominantBaseline="middle"
            fill={hovered ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.55)"}
            fontSize="7" fontFamily="'Geist Mono', monospace" letterSpacing="0.12em">
            {s.label}
          </text>
          <motion.text x={s.x + sW - 8} y={pY + 10} fill="rgba(74,222,128,0.80)"
            fontSize="7" fontFamily="'Geist Mono', monospace"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 + i * 0.22 }}>
            ✓
          </motion.text>
        </motion.g>
      ))}
      {/* Destination nodes */}
      {dests.map((d, i) => (
        <motion.g key={d.label} initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }}
          style={{ transformOrigin: `${d.x + 36}px ${d.y + 12}px` }}
          transition={{ duration: 0.4, delay: 1.1 + i * 0.18 }}>
          <rect x={d.x} y={d.y} width="72" height="24" rx="3"
            fill={hovered ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.03)"}
            stroke={hovered ? "rgba(255,255,255,0.35)" : "rgba(255,255,255,0.18)"} strokeWidth="1" />
          <motion.circle cx={d.x + 8} cy={d.y + 12} r="3"
            fill={hovered ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.5)"}
            animate={{ opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.2 + i * 0.3, repeat: Infinity, delay: i * 0.4 }} />
          <text x={d.x + 16} y={d.y + 15} fill={hovered ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.4)"}
            fontSize="6.5" fontFamily="'Geist Mono', monospace" letterSpacing="0.1em">
            {d.label}
          </text>
        </motion.g>
      ))}
      <motion.text x="160" y="197" textAnchor="middle"
        fill={hovered ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.28)"}
        fontSize="6.5" fontFamily="'Geist Mono', monospace" letterSpacing="0.14em"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6 }}>
        PIPELINE ACTIVE · 3 NODES · 3 REGIONS SYNCED
      </motion.text>
    </svg>
  );
}

function IsolatedRuntime({ hovered }: { hovered: boolean }) {
  const rackCols = [
    { x: 120, units: 5, delay: 0,    isCore: true },
    { x: 76,  units: 4, delay: 0.35, isCore: false },
    { x: 164, units: 4, delay: 0.35, isCore: false },
    { x: 32,  units: 3, delay: 0.70, isCore: false },
    { x: 208, units: 3, delay: 0.70, isCore: false },
    { x: 252, units: 2, delay: 1.05, isCore: false },
  ];
  const rW = 36; const uH = 26; const uG = 4; const baseY = 190;

  return (
    <svg width="320" height="210" viewBox="0 0 320 210" style={{ overflow: "hidden" }}>
      <defs>
        <linearGradient id="rackGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={hovered ? "rgba(220,220,220,0.14)" : "rgba(220,220,220,0.07)"} />
          <stop offset="100%" stopColor={hovered ? "rgba(220,220,220,0.06)" : "rgba(220,220,220,0.03)"} />
        </linearGradient>
      </defs>
      {[...Array(11)].map((_, i) => <line key={`gv${i}`} x1={i * 32} y1="0" x2={i * 32} y2="210" stroke="rgba(255,255,255,0.055)" strokeWidth="0.5" strokeDasharray="2 6" />)}
      {[...Array(7)].map((_, i) => <line key={`gh${i}`} x1="0" y1={i * 35} x2="320" y2={i * 35} stroke="rgba(255,255,255,0.055)" strokeWidth="0.5" strokeDasharray="2 6" />)}
      <line x1="12" y1="190" x2="308" y2="190"
        stroke={hovered ? "rgba(220,220,220,0.35)" : "rgba(220,220,220,0.18)"} strokeWidth="1" strokeLinecap="round" />
      {rackCols.map((col, ci) => {
        const rH = col.units * uH + (col.units - 1) * uG;
        const topY = baseY - rH;
        return (
          <motion.g key={ci}
            initial={{ opacity: 0, scaleY: 0, y: 20 }}
            animate={{ opacity: 1, scaleY: 1, y: 0 }}
            style={{ transformOrigin: `${col.x + rW / 2}px 190px` }}
            transition={{ type: "spring", stiffness: 180, damping: 22, delay: col.delay, mass: 1.1 }}
          >
            <rect x={col.x} y={topY} width={rW} height={rH} rx="2" fill="url(#rackGrad)"
              stroke={col.isCore
                ? hovered ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.45)"
                : hovered ? "rgba(220,220,220,0.45)" : "rgba(220,220,220,0.25)"}
              strokeWidth={col.isCore ? "1.5" : "1"} />
            {[...Array(col.units)].map((_, ui) => {
              const uy = topY + ui * (uH + uG);
              return (
                <g key={ui}>
                  {ui > 0 && <line x1={col.x + 2} y1={uy} x2={col.x + rW - 2} y2={uy}
                    stroke={hovered ? "rgba(220,220,220,0.3)" : "rgba(220,220,220,0.15)"} strokeWidth="0.5" />}
                  {[0, 1, 2].map(di => (
                    <rect key={di} x={col.x + 5 + di * 8} y={uy + 7} width="5" height="12" rx="0.8"
                      fill={hovered ? "rgba(220,220,220,0.18)" : "rgba(220,220,220,0.09)"}
                      stroke={hovered ? "rgba(220,220,220,0.4)" : "rgba(220,220,220,0.2)"} strokeWidth="0.5" />
                  ))}
                  <motion.circle cx={col.x + rW - 6} cy={uy + 8} r="2"
                    fill={col.isCore ? hovered ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.5)" : hovered ? "rgba(220,220,220,0.6)" : "rgba(220,220,220,0.3)"}
                    animate={{ opacity: [1, 0.2, 1] }}
                    transition={{ duration: 1.5 + ci * 0.2, repeat: Infinity, delay: col.delay + ui * 0.15 }} />
                </g>
              );
            })}
          </motion.g>
        );
      })}
      <motion.text x="160" y="200" textAnchor="middle"
        fill={hovered ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.28)"}
        fontSize="6.5" fontFamily="'Geist Mono', monospace" letterSpacing="0.14em"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.8 }}>
        6 NODES ONLINE · 48 vCPU · AUTO-SCALING ACTIVE
      </motion.text>
    </svg>
  );
}

function StreamingOutput({ hovered }: { hovered: boolean }) {
  const metrics = [
    { label: "CPU",  value: 72, y: 28 },
    { label: "MEM",  value: 51, y: 48 },
    { label: "NET",  value: 88, y: 68 },
    { label: "DISK", value: 34, y: 88 },
  ];
  const panels = [
    { label: "UPTIME",  val: "99.98%", y: 28 },
    { label: "LATENCY", val: "82ms",   y: 68 },
    { label: "ERRORS",  val: "0.001%", y: 108 },
    { label: "AGENTS",  val: "1,247",  y: 148 },
  ];
  const barMaxW = 130;
  const a = "rgba(220,220,220"; const al = "rgba(255,255,255";

  return (
    <svg width="320" height="210" viewBox="0 0 320 210" style={{ overflow: "hidden" }}>
      <defs>
        <linearGradient id="barFill2" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={`${a},0.85)`} />
          <stop offset="100%" stopColor={`${al},0.6)`} />
        </linearGradient>
      </defs>
      {/* Outer frame */}
      <rect x="1" y="1" width="318" height="208" rx="4"
        fill={hovered ? `${a},0.06)` : `${a},0.03)`}
        stroke={hovered ? `${a},0.45)` : `${a},0.25)`} strokeWidth="1" />
      {/* Title bar */}
      <rect x="1" y="1" width="318" height="18" rx="4"
        fill={hovered ? `${a},0.14)` : `${a},0.07)`} />
      {[0, 1, 2].map(i => (
        <motion.circle key={i} cx={11 + i * 12} cy="10" r="3.5"
          fill={`${a},${i === 0 ? (hovered ? 0.8 : 0.4) : hovered ? 0.4 : 0.2})`}
          animate={i === 0 ? { opacity: [1, 0.2, 1] } : {}}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.3 }} />
      ))}
      <text x="165" y="14" textAnchor="middle"
        fill={`${al},${hovered ? 0.7 : 0.35})`}
        fontSize="6.5" fontFamily="'Geist Mono', monospace" letterSpacing="0.12em" fontWeight="500">
        MISSION CONTROL · SYSTEMS NOMINAL
      </text>
      <motion.circle cx="302" cy="10" r="3" fill={`${al},1)`}
        animate={{ opacity: [1, 0.15, 1] }} transition={{ duration: 0.7, repeat: Infinity }} />
      {/* Health metrics */}
      <text x="10" y="24" fill={`${al},${hovered ? 0.55 : 0.28})`}
        fontSize="6" fontFamily="'Geist Mono', monospace" letterSpacing="0.14em">HEALTH METRICS</text>
      {metrics.map((m, i) => (
        <g key={m.label}>
          <text x="10" y={m.y + 10} fill={`${al},${hovered ? 0.65 : 0.38})`}
            fontSize="6.5" fontFamily="'Geist Mono', monospace" letterSpacing="0.1em">{m.label}</text>
          <rect x="38" y={m.y + 2} width={barMaxW} height="8" rx="1.5"
            fill={`${a},${hovered ? 0.1 : 0.05})`}
            stroke={`${a},${hovered ? 0.3 : 0.15})`} strokeWidth="0.5" />
          <motion.rect x="38" y={m.y + 2} height="8" rx="1.5" fill="url(#barFill2)"
            animate={{ width: [0, barMaxW * m.value / 100] }}
            transition={{ duration: 0.6 + i * 0.12, delay: 0.3 + i * 0.1, ease: [0.16, 1, 0.3, 1] }} />
          <text x={38 + barMaxW + 5} y={m.y + 10}
            fill={`${al},${hovered ? 0.65 : 0.38})`}
            fontSize="6.5" fontFamily="'Geist Mono', monospace" letterSpacing="0.08em">{m.value}%</text>
        </g>
      ))}
      {/* Vertical divider */}
      <line x1="183" y1="22" x2="183" y2="188"
        stroke={`${a},${hovered ? 0.2 : 0.1})`} strokeWidth="0.5" />
      {/* Status panels */}
      {panels.map((p, i) => (
        <motion.g key={p.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.5 + i * 0.15 }}>
          <rect x="190" y={p.y} width="120" height="32" rx="2"
            fill={`${a},${hovered ? 0.08 : 0.04})`}
            stroke={`${a},${hovered ? 0.28 : 0.15})`} strokeWidth="0.5" />
          <text x="198" y={p.y + 10} fill={`${al},${hovered ? 0.45 : 0.25})`}
            fontSize="6" fontFamily="'Geist Mono', monospace" letterSpacing="0.14em">{p.label}</text>
          <text x="198" y={p.y + 24} fill={`${al},${hovered ? 0.85 : 0.55})`}
            fontSize="10" fontFamily="'Geist Mono', monospace" letterSpacing="0.06em" fontWeight="500">{p.val}</text>
        </motion.g>
      ))}
      <motion.text x="165" y="200" textAnchor="middle"
        fill={hovered ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.22)"}
        fontSize="6.5" fontFamily="'Geist Mono', monospace" letterSpacing="0.12em"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
        ALL SYSTEMS NOMINAL · DEFENSE PRIME · ALERTS 0
      </motion.text>
    </svg>
  );
}

/* ─── Step data ─── */
const STEPS = [
  {
    n: "01", label: "Build",
    title: "Idea forms",
    desc: "Define your agent's goal and context. The orchestration layer maps intent to an execution topology across distributed compute nodes.",
    Anim: OrchestratorGrid,
  },
  {
    n: "02", label: "Deploy",
    title: "Code executes",
    desc: "Sandbox spins up and runs your logic in under 90ms. Execution streams relay output in real-time to any downstream consumer.",
    Anim: ExecutionStreams,
  },
  {
    n: "03", label: "Scale",
    title: "Isolated runtime",
    desc: "Full environment isolation, every time. A cryptographically bounded sandbox container ensures zero bleed between workloads.",
    Anim: IsolatedRuntime,
  },
  {
    n: "04", label: "Monitor",
    title: "Output delivered",
    desc: "Typed results returned to your system with sub-100ms latency. Structured payloads integrate directly into your agent pipeline.",
    Anim: StreamingOutput,
  },
];

/* ─── Step Card ─── */
function StepCard({ step, idx }: { step: typeof STEPS[0]; idx: number }) {
  const [hov, setHov] = useState(false);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      onHoverStart={() => setHov(true)}
      onHoverEnd={() => setHov(false)}
      initial={{ opacity: 0, y: 32, scale: 0.97 }}
      animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{
        opacity: { duration: 0.7, delay: idx * 0.12, ease: [0.16, 1, 0.3, 1] },
        y: { type: "spring", stiffness: 50, damping: 15, delay: idx * 0.12, restDelta: 0.001 },
        scale: { type: "spring", stiffness: 60, damping: 18, delay: idx * 0.12 },
      }}
      whileHover={{ y: -3, scale: 1.004, transition: { type: "spring", stiffness: 300, damping: 28 } }}
      style={{
        position: "relative",
        border: `1px solid ${hov ? "rgba(255,255,255,0.28)" : BORDER}`,
        display: "flex",
        flexDirection: "column",
        background: hov
          ? `linear-gradient(to bottom, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.02) 40%, ${CARD_BG} 100%)`
          : CARD_BG,
        borderRadius: 16,
        overflow: "hidden",
        cursor: "default",
        transition: "background 0.7s, border-color 0.42s",
      }}
    >
      {/* Hover top glow line */}
      {hov && (
        <motion.div
          initial={{ opacity: 0, scaleX: 0.6 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 22 }}
          style={{
            position: "absolute", top: 0, left: 0, right: 0, height: 2,
            background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.65) 40%, rgba(255,255,255,0.35) 100%)",
            pointerEvents: "none", zIndex: 3, transformOrigin: "left",
          }}
        />
      )}

      {/* Visual area */}
      <div style={{
        position: "relative", width: "100%", height: 250,
        display: "flex", alignItems: "center", justifyContent: "center",
        overflow: "hidden",
        background: hov
          ? "radial-gradient(ellipse 80% 70% at 50% 60%, rgba(255,255,255,0.09) 0%, rgba(0,0,0,0) 75%)"
          : "radial-gradient(ellipse 70% 60% at 50% 60%, rgba(255,255,255,0.045) 0%, rgba(0,0,0,0) 70%)",
        transition: "background 0.6s",
      }}>
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: `linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
          opacity: hov ? 1 : 0.55, transition: "opacity 0.5s",
        }} />
        <div style={{ position: "relative", zIndex: 1, filter: hov ? "brightness(1.6) contrast(1.12)" : "brightness(1.05)", transition: "filter 0.55s" }}>
          <step.Anim hovered={hov} />
        </div>
      </div>

      {/* Divider */}
      <div style={{
        height: 1,
        background: hov
          ? "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.35) 50%, transparent 100%)"
          : `linear-gradient(90deg, transparent 0%, ${BORDER} 50%, transparent 100%)`,
        transition: "background 0.45s",
      }} />

      {/* Text */}
      <div style={{ padding: "28px 28px 32px", flex: 1, position: "relative", zIndex: 1, display: "flex", flexDirection: "column" }}>
        {/* Step row */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, fontFamily: MONO, fontSize: 9.5, letterSpacing: ".2em", textTransform: "uppercase" }}>
          <span style={{ color: `rgba(255,255,255,${hov ? 0.72 : 0.42})`, fontWeight: 500 }}>{step.n}</span>
          <span style={{ color: "rgba(255,255,255,0.12)", fontSize: 7 }}>◆</span>
          <span style={{ color: `rgba(255,255,255,${hov ? 0.45 : 0.22})`, transition: "color 0.4s" }}>{step.label}</span>
          <motion.div
            animate={{ opacity: hov ? [1, 0.15, 1] : [0.45, 0.08, 0.45] }}
            transition={{ duration: hov ? 0.75 : 2.2, repeat: Infinity }}
            style={{ marginLeft: "auto", width: 5, height: 5, borderRadius: "50%", background: `rgba(255,255,255,${hov ? 0.85 : 0.38})` }}
          />
        </div>

        {/* Title */}
        <div style={{ fontSize: "clamp(17px, 2.2vw, 22px)", fontWeight: 500, fontFamily: MONO, letterSpacing: "-.022em", lineHeight: 1.2, color: `rgba(255,255,255,${hov ? 0.98 : 0.9})`, marginBottom: 12, transition: "color 0.3s" }}>
          {step.title}
        </div>

        {/* Description */}
        <div style={{ fontSize: 12.5, lineHeight: 1.78, color: `rgba(255,255,255,${hov ? 0.58 : 0.42})`, fontFamily: MONO, transition: "color 0.35s" }}>
          {step.desc}
        </div>

        {/* Bottom accent line */}
        <div style={{ marginTop: 22, height: 1, background: `linear-gradient(90deg, rgba(255,255,255,${hov ? 0.45 : 0.15}) 0%, transparent 60%)`, transition: "background 0.5s" }} />
      </div>
    </motion.div>
  );
}

/* ─── Section ─── */
export function Pipeline() {
  const sectionRef = useRef(null);
  const inView = useInView(sectionRef, { once: false, margin: "-80px" });

  return (
    <section
      ref={sectionRef}
      style={{ padding: "120px 0", position: "relative", zIndex: 1, background: "#000", borderTop: `1px solid ${BORDER}`, overflow: "hidden" }}
    >
      {/* Radial bg glow */}
      <div style={{ position: "absolute", top: "30%", left: "50%", transform: "translate(-50%, -50%)", width: 900, height: 500, background: "radial-gradient(ellipse at center, rgba(255,255,255,0.06) 0%, transparent 65%)", pointerEvents: "none", zIndex: 0 }} />

      <div style={{ maxWidth: 1280, margin: "0 auto", padding: "0 48px", position: "relative", zIndex: 1 }}>
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 24, fontFamily: MONO, fontSize: 9.5, letterSpacing: ".22em", textTransform: "uppercase", color: "rgba(255,255,255,0.45)" }}
        >
          <motion.div
            animate={{ opacity: [1, 0.15, 1] }}
            transition={{ duration: 1.6, repeat: Infinity }}
            style={{ width: 4, height: 4, borderRadius: "50%", background: "rgba(255,255,255,0.70)" }}
          />
          Infrastructure Pipeline
        </motion.div>

        {/* Headline */}
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.78, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          style={{ fontSize: "clamp(30px, 4.2vw, 56px)", fontWeight: 400, letterSpacing: "-0.02em", marginBottom: 64, fontFamily: MONO, lineHeight: 1.12, color: "rgba(255,255,255,0.90)" }}
        >
          From idea to production
          <br />
          <motion.span
            initial={{ opacity: 0 }}
            animate={inView ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.95, delay: 0.3 }}
            style={{ color: "#FFFFFF" }}
          >
            in four steps
          </motion.span>
        </motion.h2>

        {/* 2×2 grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16, position: "relative" }}>
          {STEPS.map((s, i) => <StepCard key={i} step={s} idx={i} />)}
        </div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ duration: 0.8, delay: 0.8 }}
          style={{ marginTop: 36, fontFamily: MONO, fontSize: 9.5, color: "rgba(255,255,255,0.40)", letterSpacing: ".16em", textTransform: "uppercase", display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}
        >
          <motion.div animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.4, repeat: Infinity }}
            style={{ width: 3, height: 3, borderRadius: "50%", background: "rgba(255,255,255,0.45)" }} />
          Distributed AI Runtime Pipeline
          <motion.div animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.4, delay: 0.7, repeat: Infinity }}
            style={{ width: 3, height: 3, borderRadius: "50%", background: "rgba(255,255,255,0.45)" }} />
        </motion.div>
      </div>
    </section>
  );
}
