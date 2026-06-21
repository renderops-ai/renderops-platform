"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";

const MONO = "'Geist Mono', ui-monospace, monospace";
const BORDER = "rgba(255,255,255,0.18)";

/* ─── Canvas helpers ─── */

function useCanvas(
  draw: (ctx: CanvasRenderingContext2D, W: number, H: number, t: number, hov: boolean) => void,
  hovered: boolean
) {
  const cvs = useRef<HTMLCanvasElement>(null);
  const hovRef = useRef(hovered);
  useEffect(() => { hovRef.current = hovered; }, [hovered]);

  useEffect(() => {
    const canvas = cvs.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const W = canvas.offsetWidth || 320;
    const H = 220;
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.scale(dpr, dpr);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    let t = 0, raf: number;
    const tick = () => {
      t += hovRef.current ? 0.6 : 0.3;
      ctx.clearRect(0, 0, W, H);
      draw(ctx, W, H, t, hovRef.current);
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);

  return cvs;
}

/* ─── Card 1: Process Execution ─── */
function ComputeEngine({ hovered }: { hovered: boolean }) {
  const cvs = useCanvas((ctx, W, H, t, hov) => {
    const chambers = [
      { x: 50,  y: 60, w: 35, h: 40, color: [0, 160, 255] as [number,number,number] },
      { x: 115, y: 60, w: 35, h: 40, color: [0, 180, 220] as [number,number,number] },
      { x: 180, y: 60, w: 35, h: 40, color: [20, 160, 200] as [number,number,number] },
      { x: 245, y: 60, w: 35, h: 40, color: [0, 140, 255] as [number,number,number] },
    ];
    // Grid
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += 25) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 25) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // Power bus
    ctx.strokeStyle = `rgba(255,255,255,${hov ? 0.3 : 0.15})`;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(W * 0.5, 30); ctx.lineTo(W * 0.5, 130); ctx.stroke();
    // Chambers
    chambers.forEach((c, i) => {
      const [r, g, b] = c.color;
      const active = Math.sin(t * 0.1 + i * 0.5) * 0.5 + 0.5 > 0.3;
      const alpha = hov ? 0.65 : 0.45;
      // Frame
      ctx.strokeStyle = `rgba(${r},${g},${b},${alpha * 0.7})`;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(c.x, c.y, c.w, c.h);
      // Top accent
      ctx.strokeStyle = `rgba(${r},${g},${b},${alpha * 0.9})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(c.x, c.y + 4); ctx.lineTo(c.x + c.w, c.y + 4); ctx.stroke();
      // Internal grid
      ctx.strokeStyle = `rgba(${r},${g},${b},${alpha * 0.25})`;
      ctx.lineWidth = 0.5;
      for (let i = 1; i < 3; i++) { const yp = c.y + c.h / 3 * i; ctx.beginPath(); ctx.moveTo(c.x + 2, yp); ctx.lineTo(c.x + c.w - 2, yp); ctx.stroke(); }
      // Active indicator
      if (active) { const pulse = Math.sin(t * 0.15) * 0.5 + 0.5; ctx.fillStyle = `rgba(${r},${g},${b},${alpha * (0.3 + pulse * 0.4)})`; ctx.fillRect(c.x + 2, c.y + 2, c.w - 4, 2); }
      // Connection to bus
      ctx.strokeStyle = `rgba(${r},${g},${b},${alpha * 0.4})`;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(c.x + c.w / 2, c.y); ctx.lineTo(W * 0.5, 50); ctx.stroke();
    });
    // Status bar
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = "9px 'Geist Mono', monospace";
    ctx.fillText("● COMPUTE ACTIVE", 14, H - 8);
    const util = 45 + Math.floor(Math.sin(t * 0.05) * 25);
    ctx.fillStyle = `rgba(255,255,255,${hov ? 0.6 : 0.4})`;
    ctx.fillText(`${util}% UTILIZATION`, W - 110, H - 8);
  }, hovered);

  return <canvas ref={cvs} style={{ width: "100%", height: 220, display: "block", borderRadius: "0 0 2px 2px" }} />;
}

/* ─── Card 2: File System ─── */
function StorageVaults({ hovered }: { hovered: boolean }) {
  const cvs = useCanvas((ctx, W, H, t, hov) => {
    const vaults = [
      { x: 10,  y: 40, w: 50, h: 100, color: [0, 160, 255] as [number,number,number], blocks: 5 },
      { x: 82,  y: 40, w: 50, h: 100, color: [0, 200, 180] as [number,number,number], blocks: 5 },
      { x: 154, y: 40, w: 50, h: 100, color: [80, 140, 255] as [number,number,number], blocks: 5 },
      { x: 226, y: 40, w: 50, h: 100, color: [0, 180, 220] as [number,number,number], blocks: 5 },
    ];
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += 20) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    vaults.forEach((v, vi) => {
      const [r, g, b] = v.color;
      ctx.strokeStyle = `rgba(${r},${g},${b},${hov ? 0.5 : 0.3})`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(v.x, v.y, v.w, v.h);
      ctx.fillStyle = `rgba(${r},${g},${b},${hov ? 0.4 : 0.2})`;
      ctx.fillRect(v.x, v.y, v.w, 8);
      const blockH = (v.h - 12) / v.blocks;
      for (let i = 0; i < v.blocks; i++) {
        const by = v.y + 10 + i * blockH;
        const cycle = (t * 0.06 + vi * 0.3 + i * 0.15) % 1;
        const filling = Math.sin(cycle * Math.PI * 2) * 0.5 + 0.5;
        ctx.strokeStyle = `rgba(${r},${g},${b},${hov ? 0.6 : 0.4})`;
        ctx.lineWidth = 1.1;
        ctx.strokeRect(v.x + 3, by, v.w - 6, blockH - 2);
        if (filling > 0) {
          ctx.fillStyle = `rgba(${r},${g},${b},${(hov ? 0.6 : 0.4) * filling * 0.3})`;
          ctx.fillRect(v.x + 4, by + 1, v.w - 8, blockH - 4);
          const segs = 3;
          for (let s = 0; s < segs; s++) {
            const active = Math.sin(t * 0.08 + s * 1.2) * 0.5 + 0.5 > 0.4;
            if (active) { ctx.fillStyle = `rgba(${r},${g},${b},${(hov ? 0.6 : 0.4) * 0.6})`; ctx.fillRect(v.x + 3 + 2, by + 4 + s * (blockH / segs * 0.7), v.w - 10, (blockH / segs) * 0.5); }
          }
        }
      }
      // Flow arrows
      const fp = (t * 0.1 + vi * 0.25) % 1;
      if (fp < 0.7) {
        ctx.strokeStyle = `rgba(${r},${g},${b},${(1 - fp) * (hov ? 0.5 : 0.25)})`;
        ctx.lineWidth = 1.5;
        const ay = v.y + v.h + 12 + fp * 15;
        ctx.beginPath(); ctx.moveTo(v.x + v.w / 2, ay - 4); ctx.lineTo(v.x + v.w / 2 - 3, ay); ctx.lineTo(v.x + v.w / 2 + 3, ay); ctx.stroke();
      }
    });
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = "9px 'Geist Mono', monospace";
    ctx.fillText(`${vaults.length} VAULTS ACTIVE`, 14, H - 8);
    const used = Math.floor(Math.sin(t * 0.04) * 30 + 60);
    ctx.fillStyle = `rgba(255,255,255,${hov ? 0.6 : 0.4})`;
    ctx.fillText(`${used}% CAPACITY`, W - 90, H - 8);
  }, hovered);

  return <canvas ref={cvs} style={{ width: "100%", height: 220, display: "block" }} />;
}

/* ─── Card 3: Git Integration ─── */
function RoutingNetwork({ hovered }: { hovered: boolean }) {
  const cvs = useCanvas((ctx, W, H, t, hov) => {
    const nodes = [
      { x: W * 0.15, y: H * 0.3, color: [0, 160, 255] as [number,number,number], label: "INGRESS" },
      { x: W * 0.35, y: H * 0.15, color: [80, 200, 255] as [number,number,number], label: "" },
      { x: W * 0.35, y: H * 0.45, color: [0, 180, 220] as [number,number,number], label: "" },
      { x: W * 0.65, y: H * 0.3, color: [0, 140, 255] as [number,number,number], label: "" },
      { x: W * 0.85, y: H * 0.3, color: [0, 200, 180] as [number,number,number], label: "EGRESS" },
    ];
    const edges = [[0,1],[0,2],[1,3],[2,3],[3,4]];
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += 25) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 25) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // Edges
    edges.forEach(([a, b], ei) => {
      const na = nodes[a]; const nb = nodes[b];
      const [r1, g1, b1] = na.color; const [r2, g2, b2] = nb.color;
      const grad = ctx.createLinearGradient(na.x, na.y, nb.x, nb.y);
      grad.addColorStop(0, `rgba(${r1},${g1},${b1},${hov ? 0.6 : 0.35})`);
      grad.addColorStop(1, `rgba(${r2},${g2},${b2},${hov ? 0.6 : 0.35})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(na.x, na.y); ctx.lineTo(nb.x, nb.y); ctx.stroke();
      // Packet
      const phase = (t * 0.07 + ei * 0.3) % 1;
      const px = na.x + (nb.x - na.x) * phase;
      const py = na.y + (nb.y - na.y) * phase;
      const [pr, pg, pb] = na.color;
      ctx.beginPath(); ctx.arc(px, py, 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${pr},${pg},${pb},${hov ? 0.9 : 0.6})`;
      ctx.fill();
    });
    // Nodes (hexagons)
    nodes.forEach((n, ni) => {
      const [r, g, b] = n.color;
      ctx.strokeStyle = `rgba(${r},${g},${b},${hov ? 0.85 : 0.55})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let j = 0; j < 6; j++) {
        const angle = j * Math.PI / 3 - Math.PI / 6;
        const x = n.x + Math.cos(angle) * 5;
        const y = n.y + Math.sin(angle) * 5;
        if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.stroke();
      ctx.fillStyle = `rgba(${r},${g},${b},${hov ? 0.4 : 0.25})`; ctx.fill();
      // Pulse ring
      const pulse = Math.sin(t * 0.09 + ni * 0.6) * 0.5 + 0.5;
      ctx.strokeStyle = `rgba(${r},${g},${b},${pulse * (hov ? 0.4 : 0.2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(n.x, n.y, 9 + pulse * 4, 0, Math.PI * 2); ctx.stroke();
      if (n.label) {
        ctx.fillStyle = `rgba(${r},${g},${b},${hov ? 0.8 : 0.5})`;
        ctx.font = "7px 'Geist Mono', monospace";
        ctx.textAlign = "center";
        ctx.fillText(n.label, n.x, n.y + H * 0.12);
        ctx.textAlign = "left";
      }
    });
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = "9px 'Geist Mono', monospace";
    ctx.fillText("● ROUTING ACTIVE", 14, H - 8);
    const throughput = 78 + Math.floor(Math.sin(t * 0.06) * 15);
    ctx.fillStyle = `rgba(255,255,255,${hov ? 0.6 : 0.4})`;
    ctx.fillText(`${throughput} Mbps`, W - 70, H - 8);
  }, hovered);

  return <canvas ref={cvs} style={{ width: "100%", height: 220, display: "block" }} />;
}

/* ─── Card 4: Code Intelligence ─── */
function SecurityBarriers({ hovered }: { hovered: boolean }) {
  const cvs = useCanvas((ctx, W, H, t, hov) => {
    const barriers = [
      { radius: 90, color: [255, 150, 100] as [number,number,number] },
      { radius: 68, color: [255, 120, 80]  as [number,number,number] },
      { radius: 46, color: [255, 100, 80]  as [number,number,number] },
      { radius: 26, color: [0, 160, 255]   as [number,number,number] },
    ];
    ctx.strokeStyle = "rgba(255,100,80,0.04)";
    ctx.lineWidth = 0.5;
    for (let x = 0; x < W; x += 25) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    const cx = W * 0.5, cy = H * 0.5;
    barriers.forEach((b, bi) => {
      const [r, g, bl] = b.color;
      const alpha = hov ? 0.7 : 0.5;
      // Glow
      const glowGrad = ctx.createRadialGradient(cx, cy, b.radius - 2, cx, cy, b.radius + 8);
      glowGrad.addColorStop(0, `rgba(${r},${g},${bl},${alpha * 0.3})`);
      glowGrad.addColorStop(1, `rgba(${r},${g},${bl},0)`);
      ctx.fillStyle = glowGrad;
      ctx.beginPath(); ctx.arc(cx, cy, b.radius + 8, 0, Math.PI * 2); ctx.fill();
      // Ring
      ctx.strokeStyle = `rgba(${r},${g},${bl},${alpha})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(cx, cy, b.radius, 0, Math.PI * 2); ctx.stroke();
      // Scan segments
      if (bi < 3) {
        const segs = 8;
        for (let s = 0; s < segs; s++) {
          const a1 = s / segs * Math.PI * 2 - Math.PI / 2;
          const a2 = (s + 0.5) / segs * Math.PI * 2 - Math.PI / 2;
          const phase = (t * 0.15 + s * 0.1) % 1;
          if (phase > 0.3 && phase < 0.8) {
            ctx.strokeStyle = `rgba(${r},${g},${bl},${alpha * 0.6})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(cx, cy, b.radius, a1, a2); ctx.stroke();
          }
        }
      }
    });
    // Core
    ctx.fillStyle = "rgba(255,255,255,0.4)";
    ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.8)";
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy, 20, 0, Math.PI * 2); ctx.stroke();
    const corePulse = Math.sin(t * 0.08) * 0.5 + 0.5;
    ctx.fillStyle = `rgba(255,255,255,${corePulse * (hov ? 0.6 : 0.3)})`;
    ctx.beginPath(); ctx.arc(cx, cy, 9, 0, Math.PI * 2); ctx.fill();
    // Shield icon
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy - 5); ctx.lineTo(cx + 7, cy - 5);
    ctx.lineTo(cx + 7, cy + 3); ctx.quadraticCurveTo(cx, cy + 10, cx - 7, cy + 3);
    ctx.closePath(); ctx.stroke();
    // Threat indicators
    for (let i = 0; i < 3; i++) {
      const angle = t * 0.06 + i * (Math.PI * 2 / 3);
      const r2 = 78 + Math.sin(t * 0.09 + i) * 4;
      const tx = cx + Math.cos(angle) * r2;
      const ty = cy + Math.sin(angle) * r2;
      ctx.beginPath(); ctx.arc(tx, ty, 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,120,80,${hov ? 0.75 : 0.45})`; ctx.fill();
    }
    ctx.fillStyle = "rgba(255,120,80,0.5)";
    ctx.font = "9px 'Geist Mono', monospace";
    ctx.fillText("● SECURITY ACTIVE", 14, H - 8);
    ctx.fillStyle = "rgba(255,120,80,0.6)";
    ctx.fillText("1 THREATS", W - 75, H - 8);
  }, hovered);

  return <canvas ref={cvs} style={{ width: "100%", height: 220, display: "block" }} />;
}

/* ─── Card data ─── */
const CARDS = [
  { title: "Process Execution", desc: "Spawn and orchestrate any runtime process with full stdio capture and real-time output streaming.",          tag: "RUNTIME",         accent: [0, 160, 255],  Anim: ComputeEngine    },
  { title: "File System",       desc: "Read, write, and mount ephemeral layered filesystems per sandbox with instant volume provisioning.",          tag: "STORAGE",         accent: [0, 200, 160],  Anim: StorageVaults    },
  { title: "Git Integration",   desc: "Clone, branch, and commit from inside any sandbox runtime with real-time repository synchronization.",        tag: "VERSION CONTROL", accent: [80, 200, 255], Anim: RoutingNetwork   },
  { title: "Code Intelligence", desc: "Semantic analysis, type inference, linting, and AI-powered diagnostics in real-time.",                        tag: "AI ANALYSIS",     accent: [120, 100, 255],Anim: SecurityBarriers },
] as const;

/* ─── Individual card ─── */
function CtrlCard({ card, isLast }: { card: typeof CARDS[number]; isLast: boolean }) {
  const [hov, setHov] = useState(false);
  const [r, g, b] = card.accent;
  const Anim = card.Anim as React.ComponentType<{ hovered: boolean }>;

  return (
    <motion.div
      onHoverStart={() => setHov(true)}
      onHoverEnd={() => setHov(false)}
      style={{
        borderRight: !isLast ? "1px solid rgba(255,255,255,0.07)" : "none",
        cursor: "default", textAlign: "left", position: "relative",
        overflow: "hidden", display: "flex", flexDirection: "column",
        height: "100%", minHeight: 420,
        background: hov
          ? `linear-gradient(160deg, rgba(${r},${g},${b},0.07) 0%, rgba(4,6,10,0.95) 55%)`
          : "rgba(4,6,10,0.95)",
        boxShadow: hov
          ? `inset 0 0 0 1px rgba(${r},${g},${b},0.35), inset 0 0 40px rgba(${r},${g},${b},0.04), 0 0 30px rgba(${r},${g},${b},0.08)`
          : "inset 0 0 0 1px rgba(255,255,255,0.06)",
        transition: "background 0.55s cubic-bezier(0.22,1,0.36,1)",
      }}
    >
      {/* Corner brackets — top-left, top-right */}
      {[false, true].map((right) => (
        <div key={String(right)} style={{
          position: "absolute", top: 0, [right ? "right" : "left"]: 0,
          width: 16, height: 16,
          borderTop: `1px solid rgba(${r},${g},${b},${hov ? 0.6 : 0.2})`,
          [right ? "borderRight" : "borderLeft"]: `1px solid rgba(${r},${g},${b},${hov ? 0.6 : 0.2})`,
          transition: "border-color 0.5s", zIndex: 2,
        }} />
      ))}
      {/* Bottom-left, bottom-right */}
      {[false, true].map((right) => (
        <div key={"b" + String(right)} style={{
          position: "absolute", bottom: 0, [right ? "right" : "left"]: 0,
          width: 16, height: 16,
          borderBottom: `1px solid rgba(${r},${g},${b},${hov ? 0.6 : 0.2})`,
          [right ? "borderRight" : "borderLeft"]: `1px solid rgba(${r},${g},${b},${hov ? 0.6 : 0.2})`,
          transition: "border-color 0.5s", zIndex: 2,
        }} />
      ))}

      {/* Top glow line */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 1,
        background: `linear-gradient(90deg, transparent 0%, rgba(${r},${g},${b},${hov ? 0.7 : 0.15}) 50%, transparent 100%)`,
        transition: "background 0.5s", zIndex: 2,
      }} />

      {/* Header content */}
      <div style={{ padding: "28px 24px 0", position: "relative", zIndex: 1 }}>
        {/* Tag badge */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          fontFamily: MONO, fontSize: 8.5, letterSpacing: ".16em",
          color: `rgba(${r},${g},${b},0.7)`,
          border: `1px solid rgba(${r},${g},${b},0.2)`,
          padding: "3px 8px", marginBottom: 14, borderRadius: 2,
          background: `rgba(${r},${g},${b},0.04)`,
        }}>
          <span style={{ width: 4, height: 4, borderRadius: "50%", background: `rgba(${r},${g},${b},0.7)`, display: "inline-block" }} />
          {card.tag}
        </div>

        {/* Title */}
        <div style={{ fontSize: "clamp(15px, 1.5vw, 18px)", fontWeight: 500, letterSpacing: "-.02em", lineHeight: 1.25, color: "rgba(255,255,255,0.94)", fontFamily: MONO, marginBottom: 10 }}>
          {card.title}
        </div>

        {/* Description */}
        <div style={{ fontSize: 12, color: "rgba(255,255,255,0.48)", lineHeight: 1.75, fontFamily: MONO, marginBottom: 20 }}>
          {card.desc}
        </div>
      </div>

      {/* Separator */}
      <div style={{ height: 1, margin: "0 24px", background: `linear-gradient(90deg, rgba(${r},${g},${b},${hov ? 0.25 : 0.08}) 0%, transparent 100%)`, transition: "background 0.5s", zIndex: 1, position: "relative" }} />

      {/* Animation */}
      <div style={{ flex: 1, position: "relative", overflow: "hidden", zIndex: 1, opacity: hov ? 1 : 0.65, transition: "opacity 0.7s cubic-bezier(0.22,1,0.36,1)" }}>
        <Anim hovered={hov} />
      </div>

      {/* Explore API footer (hover only) */}
      <motion.div
        animate={{ opacity: hov ? 1 : 0, y: hov ? 0 : 5 }}
        transition={{ type: "spring", stiffness: 200, damping: 22, restDelta: 0.001 }}
        style={{ padding: "10px 24px 16px", fontFamily: MONO, fontSize: 9, color: `rgba(${r},${g},${b},0.6)`, letterSpacing: ".1em", position: "relative", zIndex: 1, display: "flex", alignItems: "center", justifyContent: "space-between" }}
      >
        <span>Explore API →</span>
        <span style={{ color: "rgba(255,255,255,0.2)" }}>◈</span>
      </motion.div>
    </motion.div>
  );
}

/* ─── Section ─── */
export function ProgrammaticControl() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <section ref={ref} style={{ padding: "96px 48px", textAlign: "center", position: "relative", zIndex: 1, background: "#0A0A0A", borderTop: `1px solid ${BORDER}` }}>
      {/* Grid bg */}
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, opacity: 0.025, pointerEvents: "none" }}>
        <defs>
          <pattern id="pgrid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,1)" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#pgrid)" />
      </svg>
      {/* Radial glows */}
      <div style={{ position: "absolute", top: "10%", left: "15%", width: 400, height: 400, background: "radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%)", filter: "blur(40px)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", top: "20%", right: "10%", width: 350, height: 350, background: "radial-gradient(circle, rgba(255,255,255,0.03) 0%, transparent 70%)", filter: "blur(40px)", pointerEvents: "none" }} />

      <div style={{ position: "relative", zIndex: 1 }}>
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          style={{ display: "inline-flex", alignItems: "center", gap: 8, marginBottom: 18, fontFamily: MONO, fontSize: 9.5, letterSpacing: ".22em", textTransform: "uppercase", color: "rgba(255,255,255,0.38)" }}
        >
          <span style={{ display: "inline-block", width: 24, height: 1, background: "rgba(255,255,255,0.3)" }} />
          Full-Stack Execution Control
          <span style={{ display: "inline-block", width: 24, height: 1, background: "rgba(255,255,255,0.3)" }} />
        </motion.div>

        {/* Headline */}
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          style={{ fontSize: "clamp(32px, 5.5vw, 72px)", fontWeight: 400, letterSpacing: "-0.02em", marginBottom: 18, fontFamily: MONO, lineHeight: 1.05 }}
        >
          Programmatic Control.
        </motion.h2>
        <motion.h2
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.10, ease: [0.16, 1, 0.3, 1] }}
          style={{ fontSize: "clamp(32px, 5.5vw, 72px)", fontWeight: 400, letterSpacing: "-0.02em", marginBottom: 64, fontFamily: MONO, lineHeight: 1.05, color: "rgba(255,255,255,0.22)" }}
        >
          Every Layer.
        </motion.h2>

        {/* 4-card grid */}
        <div style={{
          display: "grid", gridTemplateColumns: "repeat(4, 1fr)",
          border: `1px solid ${BORDER}`,
          boxShadow: "0 0 0 1px rgba(255,255,255,0.03), 0 32px 80px rgba(0,0,0,0.5)",
          borderRadius: 4, overflow: "hidden", alignItems: "stretch",
        }}>
          {CARDS.map((c, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <CtrlCard card={c} isLast={i === CARDS.length - 1} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
