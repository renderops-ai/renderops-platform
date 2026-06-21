"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";

const MONO = "'Geist Mono', ui-monospace, monospace";

const C = {
  bg: "#030303",
  border: "rgba(255,255,255,0.18)",
  borderHov: "rgba(255,255,255,0.40)",
  body: "rgba(255,255,255,0.88)",
  muted: "rgba(255,255,255,0.62)",
  mono: MONO,
  cardBg: "rgba(255,255,255,0.05)",
  cardBgHov: "rgba(255,255,255,0.10)",
  cardShadow: "0 8px 24px rgba(0,0,0,0.30)",
  cardShadowHov: "0 16px 48px rgba(0,0,0,0.40)",
};

// ════════════════════════════════════════════════════════════════════
//  ILLUSTRATION 1 — API Execution (modules snap into core SDK)
// ════════════════════════════════════════════════════════════════════
function IlluAPIExecution({ hovered }: { hovered: boolean }) {
  const [step, setStep] = useState(0);
  const [attached, setAttached] = useState([false, false, false, false]);
  useEffect(() => {
    let idx = 0;
    const iv = setInterval(() => {
      idx = (idx + 1) % 5;
      setStep(idx);
      if (idx < 4) setAttached((prev) => { const n = [...prev]; n[idx] = true; return n; });
      else setTimeout(() => { setAttached([false, false, false, false]); idx = 0; setStep(0); }, 600);
    }, hovered ? 520 : 900);
    return () => clearInterval(iv);
  }, [hovered]);
  const dockColors = ["#EAEAEA", "#5ce0b8", "#BBBBBB", "#f59e42"];
  const dockLabels = ["/core", "/exec", "/fs", "/net"];
  return (
    <div style={{ width: "100%", height: "100%", minHeight: 170, position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <style>{`
        @keyframes sdk-snap { 0%{transform:translateX(44px) scale(0.88);opacity:0} 60%{transform:translateX(-3px) scale(1.04);opacity:1} 100%{transform:translateX(0) scale(1);opacity:1} }
        @keyframes sdk-pulse { 0%,100%{opacity:0.55} 50%{opacity:1} }
        @keyframes sdk-scan { 0%{transform:translateY(0)} 100%{transform:translateY(132px)} }
      `}</style>
      <svg width="100%" height="100%" viewBox="0 0 320 170" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="sdk-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="0.4" />
          </pattern>
          <marker id="arr" markerWidth="5" markerHeight="5" refX="3" refY="2.5" orient="auto">
            <path d="M 0 0 L 5 2.5 L 0 5 Z" fill="rgba(255,255,255,0.5)" />
          </marker>
        </defs>
        <rect width="320" height="170" fill="url(#sdk-grid)" />
        <g transform="translate(18, 17)">
          <rect x="0" y="0" width="98" height="136" rx="2" fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
          {([[0, 0], [98, 0], [0, 136], [98, 136]] as [number, number][]).map(([cx2, cy2], ci) => (
            <g key={`api-corner-${ci}`}>
              <line x1={cx2} y1={cy2} x2={cx2 + [1, -1, 1, -1][ci] * 6} y2={cy2} stroke="rgba(255,255,255,0.55)" strokeWidth="0.7" />
              <line x1={cx2} y1={cy2} x2={cx2} y2={cy2 + [1, 1, -1, -1][ci] * 6} stroke="rgba(255,255,255,0.55)" strokeWidth="0.7" />
            </g>
          ))}
          <rect x="0" y="0" width="98" height="2" rx="0" fill="rgba(255,255,255,0.18)" style={{ animation: "sdk-scan 2.4s linear infinite", transformOrigin: "0 0" }} />
          <text x="49" y="155" textAnchor="middle" fontFamily={MONO} fontSize="7" fill="rgba(255,255,255,0.50)">@renderops/sdk</text>
          {dockLabels.map((lbl, i) => (
            <g key={`api-dock-${lbl}`} transform={`translate(8, ${i * 34 + 10})`}>
              <rect x="0" y="0" width="82" height="22" rx="1.5" fill={attached[i] ? `${dockColors[i]}18` : "rgba(255,255,255,0.03)"} stroke={attached[i] ? dockColors[i] : "rgba(255,255,255,0.08)"} strokeWidth={attached[i] ? "0.9" : "0.5"} style={{ transition: "all 0.35s cubic-bezier(0.22,1,0.36,1)" }} />
              {attached[i] && (
                <g>
                  <circle cx="11" cy="11" r="3.5" fill={dockColors[i]} opacity="0.85" />
                  <text x="20" y="14.5" fontFamily={MONO} fontSize="6.5" fill={dockColors[i]} opacity="0.90">{lbl}</text>
                  <text x="68" y="14.5" textAnchor="end" fontFamily={MONO} fontSize="5.5" fill="rgba(0,220,120,0.80)">✓</text>
                </g>
              )}
              {!attached[i] && (
                <text x="41" y="14.5" textAnchor="middle" fontFamily={MONO} fontSize="6" fill="rgba(255,255,255,0.14)">{lbl}</text>
              )}
            </g>
          ))}
          {dockLabels.map((lbl, i) => (
            <g key={`api-module-${lbl}`} transform={`translate(138, ${i * 34 + 27})`} style={{ animation: step === i && !attached[i] ? "sdk-snap 0.42s cubic-bezier(0.22,1,0.36,1) forwards" : "none", opacity: attached[i] ? 0 : 1, transition: attached[i] ? "opacity 0.2s" : "none" }}>
              <rect x="0" y="0" width="72" height="22" rx="1.5" fill={`${dockColors[i]}12`} stroke={dockColors[i]} strokeWidth="0.8" />
              <circle cx="11" cy="11" r="3" fill={dockColors[i]} opacity="0.7" />
              <text x="20" y="14.5" fontFamily={MONO} fontSize="6.5" fill={dockColors[i]} opacity="0.80">{lbl}</text>
            </g>
          ))}
          {dockLabels.map((lbl, i) => attached[i] ? null : (
            <line key={`api-line-${lbl}`} x1="136" y1={i * 34 + 38} x2="122" y2={i * 34 + 38} stroke={dockColors[i]} strokeWidth="0.6" strokeDasharray="3 3" opacity="0.35" markerEnd="url(#arr)" />
          ))}
          <rect x="218" y="14" width="90" height="18" rx="2" fill="rgba(0,200,120,0.08)" stroke="rgba(0,200,120,0.28)" strokeWidth="0.6" />
          <circle cx="228" cy="23" r="2.5" fill="rgba(0,210,120,0.85)" style={{ animation: "sdk-pulse 1.8s ease-in-out infinite" }} />
          <text x="235" y="26.5" fontFamily={MONO} fontSize="6.5" fill="rgba(0,210,120,0.80)">SDK READY</text>
          <text x="220" y="148" fontFamily={MONO} fontSize="6.5" fill="rgba(255,255,255,0.16)">v4.2.1 · esm + cjs</text>
        </g>
      </svg>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  ILLUSTRATION 2 — Persistent Storage (isolated runtime chambers)
// ════════════════════════════════════════════════════════════════════
function IlluStorage({ hovered }: { hovered: boolean }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [states, setStates] = useState<string[]>(["idle", "idle", "idle"]);
  useEffect(() => {
    const cycle = ["idle", "booting", "running", "done"];
    let t = 0;
    const iv = setInterval(() => {
      t++;
      setStates((prev) => { const n = [...prev]; const i = t % 3; const cur = cycle.indexOf(n[i]); n[i] = cycle[(cur + 1) % cycle.length]; return n; });
      setActiveIdx(t % 3);
    }, hovered ? 600 : 1000);
    return () => clearInterval(iv);
  }, [hovered]);
  const chambers = [{ label: "sbx-alpha", port: 3001, color: "#EAEAEA" }, { label: "sbx-beta", port: 3002, color: "#5ce0b8" }, { label: "sbx-gamma", port: 3003, color: "#BBBBBB" }];
  const stateColors: Record<string, string> = { idle: "rgba(255,255,255,0.16)", booting: "rgba(255,180,0,0.80)", running: "rgba(0,210,120,0.85)", done: "rgba(255,255,255,0.85)" };
  const stateLabels: Record<string, string> = { idle: "IDLE", booting: "BOOT", running: "RUN", done: "DONE" };
  return (
    <div style={{ width: "100%", height: "100%", minHeight: 170, position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <style>{`
        @keyframes sbx-boot { 0%{stroke-dashoffset:80} 100%{stroke-dashoffset:0} }
        @keyframes sbx-run-pulse { 0%,100%{opacity:0.6} 50%{opacity:1} }
      `}</style>
      <svg width="100%" height="100%" viewBox="0 0 320 170" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="sbx-grid" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M 18 0 L 0 0 0 18" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.35" />
          </pattern>
        </defs>
        <rect width="320" height="170" fill="url(#sbx-grid)" />
        {chambers.map((ch, i) => {
          const x = 20 + i * 96;
          const st = states[i];
          const col = ch.color;
          const isActive = i === activeIdx;
          return (
            <g key={`storage-chamber-${ch.label}`} transform={`translate(${x}, 22)`}>
              <rect x="0" y="0" width="80" height="112" rx="2" fill={st === "running" ? `${col}0a` : "rgba(255,255,255,0.02)"} stroke={col} strokeWidth={isActive ? "0.9" : "0.45"} opacity={isActive ? 1 : 0.45} style={{ transition: "all 0.5s cubic-bezier(0.22,1,0.36,1)" }} />
              {([[0, 0], [80, 0], [0, 112], [80, 112]] as [number, number][]).map(([cx2, cy2], ci) => (
                <g key={`storage-corner-${ch.label}-${ci}`}>
                  <line x1={cx2} y1={cy2} x2={cx2 + [1, -1, 1, -1][ci] * 5} y2={cy2} stroke={col} strokeWidth="0.6" opacity={isActive ? 0.70 : 0.30} />
                  <line x1={cx2} y1={cy2} x2={cx2} y2={cy2 + [1, 1, -1, -1][ci] * 5} stroke={col} strokeWidth="0.6" opacity={isActive ? 0.70 : 0.30} />
                </g>
              ))}
              <circle cx="40" cy="44" r="22" stroke={col} strokeWidth="0.7" opacity={isActive ? 0.18 : 0.08} fill="none" />
              {st === "running" && <circle cx="40" cy="44" r="22" stroke={col} strokeWidth="1.2" fill="none" strokeDasharray="138" strokeDashoffset="0" opacity="0.65" style={{ animation: "sbx-run-pulse 1.2s ease-in-out infinite", transformOrigin: "40px 44px" }} />}
              {st === "booting" && <circle cx="40" cy="44" r="22" stroke={col} strokeWidth="1.0" fill="none" strokeDasharray="80 58" strokeDashoffset="0" opacity="0.60" style={{ animation: "sbx-boot 0.8s ease-out forwards", transformOrigin: "40px 44px" }} />}
              {st === "done" && <circle cx="40" cy="44" r="22" stroke={col} strokeWidth="0.8" fill="none" strokeDasharray="138" opacity="0.55" />}
              <rect x="29" y="33" width="22" height="22" rx="2" fill={`${col}14`} stroke={col} strokeWidth="0.6" opacity={isActive ? 0.80 : 0.35} />
              <text x="40" y="47.5" textAnchor="middle" fontFamily={MONO} fontSize="8" fill={col} opacity={isActive ? 0.85 : 0.40}>{["⬡", "◈", "⬡"][i]}</text>
              <circle cx="40" cy="78" r="3.5" fill={stateColors[st]} style={{ transition: "fill 0.4s" }} />
              <rect x="14" y="72" width="52" height="10" rx="1" fill={`${stateColors[st]}15`} />
              <text x="40" y="80" textAnchor="middle" fontFamily={MONO} fontSize="5.5" fill={stateColors[st]} style={{ transition: "fill 0.4s" }}>{stateLabels[st]}</text>
              <text x="40" y="94" textAnchor="middle" fontFamily={MONO} fontSize="6" fill={col} opacity={isActive ? 0.80 : 0.35}>{ch.label}</text>
              <text x="40" y="107" textAnchor="middle" fontFamily={MONO} fontSize="5.5" fill="rgba(255,255,255,0.22)">:{ch.port}</text>
            </g>
          );
        })}
        <rect x="14" y="148" width="292" height="14" rx="1.5" fill="rgba(255,255,255,0.028)" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
        <text x="22" y="158" fontFamily={MONO} fontSize="6" fill="rgba(255,255,255,0.30)">isolation: microVM</text>
        <text x="160" y="158" textAnchor="middle" fontFamily={MONO} fontSize="6" fill="rgba(0,210,120,0.60)">● 3 containers</text>
        <text x="298" y="158" textAnchor="end" fontFamily={MONO} fontSize="6" fill="rgba(255,255,255,0.25)">47ms cold start</text>
      </svg>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  ILLUSTRATION 3 — Runtime Ecosystem (browser automation steps)
// ════════════════════════════════════════════════════════════════════
function IlluRuntime({ hovered }: { hovered: boolean }) {
  const [activeStep, setActiveStep] = useState(0);
  const [completed, setCompleted] = useState<number[]>([]);
  useEffect(() => {
    let s = 0;
    let done: number[] = [];
    const iv = setInterval(() => {
      done = [...done, s];
      setCompleted([...done]);
      s = (s + 1) % 5;
      setActiveStep(s);
      if (s === 0) { done = []; setCompleted([]); }
    }, hovered ? 560 : 900);
    return () => clearInterval(iv);
  }, [hovered]);
  const steps = [
    { label: "navigate()", icon: "→", detail: "example.com" },
    { label: "find()", icon: "◎", detail: "#login-btn" },
    { label: "click()", icon: "↖", detail: "button[type=submit]" },
    { label: "fill()", icon: "✎", detail: "input.email" },
    { label: "screenshot()", icon: "▣", detail: "viewport 1280px" },
  ];
  const stepColors = ["#EAEAEA", "#5ce0b8", "#BBBBBB", "#f59e42", "#f472b6"];
  return (
    <div style={{ width: "100%", height: "100%", minHeight: 170, position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <style>{`
        @keyframes brw-step { 0%{transform:translateX(-8px);opacity:0} 100%{transform:translateX(0);opacity:1} }
        @keyframes brw-cursor { 0%,100%{opacity:0} 50%{opacity:1} }
        @keyframes brw-check { 0%{transform:scale(0)} 60%{transform:scale(1.2)} 100%{transform:scale(1)} }
      `}</style>
      <svg width="100%" height="100%" viewBox="0 0 320 170" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="brw-grid" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.35" />
          </pattern>
        </defs>
        <rect width="320" height="170" fill="url(#brw-grid)" />
        <g transform="translate(14, 14)">
          <rect x="0" y="0" width="148" height="142" rx="3" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.12)" strokeWidth="0.7" />
          <rect x="0" y="0" width="148" height="20" rx="3" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
          <circle cx="11" cy="10" r="3" fill="rgba(255,80,80,0.45)" />
          <circle cx="22" cy="10" r="3" fill="rgba(255,180,0,0.45)" />
          <circle cx="33" cy="10" r="3" fill="rgba(0,200,80,0.45)" />
          <rect x="44" y="5" width="96" height="10" rx="2" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
          <text x="92" y="13" textAnchor="middle" fontFamily={MONO} fontSize="5.5" fill="rgba(255,255,255,0.40)">example.com</text>
          <rect x="8" y="28" width="132" height="8" rx="1" fill="rgba(255,255,255,0.06)" />
          <rect x="8" y="42" width="90" height="6" rx="1" fill="rgba(255,255,255,0.04)" />
          <rect x="8" y="54" width="112" height="6" rx="1" fill="rgba(255,255,255,0.04)" />
          <rect x="8" y="68" width="80" height="24" rx="2" fill={activeStep === 1 || activeStep === 2 ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.04)"} stroke={activeStep === 1 || activeStep === 2 ? "rgba(255,255,255,0.55)" : "rgba(255,255,255,0.08)"} strokeWidth="0.7" style={{ transition: "all 0.4s" }} />
          <text x="48" y="83" textAnchor="middle" fontFamily={MONO} fontSize="7" fill={activeStep === 1 || activeStep === 2 ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.25)"} style={{ transition: "fill 0.4s" }}>LOG IN</text>
          <rect x="8" y="100" width="132" height="16" rx="1.5" fill={activeStep === 3 ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.03)"} stroke={activeStep === 3 ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.08)"} strokeWidth="0.7" style={{ transition: "all 0.4s" }} />
          {activeStep === 3 && <text x="16" y="111" fontFamily={MONO} fontSize="6" fill="rgba(255,255,255,0.80)">agent@renderops.io</text>}
          {activeStep === 3 && <rect x="134" y="103" width="1.5" height="10" fill="rgba(255,255,255,0.90)" style={{ animation: "brw-cursor 0.8s step-end infinite" }} />}
          {activeStep === 4 && <rect x="0" y="0" width="148" height="142" rx="3" fill="rgba(255,255,255,0.07)" style={{ animation: "brw-step 0.3s ease-out" }} />}
          <g transform={`translate(${[60, 48, 48, 60, 90][activeStep]}, ${[40, 78, 78, 110, 90][activeStep]})`} style={{ transition: "transform 0.4s cubic-bezier(0.22,1,0.36,1)" }}>
            <path d="M 0 0 L 0 10 L 3 7 L 6 13 L 7.5 12.5 L 4.5 6.5 L 8 6 Z" fill="rgba(255,255,255,0.75)" stroke="rgba(0,0,0,0.3)" strokeWidth="0.5" />
          </g>
        </g>
        <g transform="translate(174, 14)">
          {steps.map((s, i) => {
            const isDone = completed.includes(i);
            const isActive = activeStep === i;
            const col = stepColors[i];
            return (
              <g key={`runtime-step-${s.label}`} transform={`translate(0, ${i * 27})`}>
                {i < 4 && <line x1="10" y1="20" x2="10" y2="27" stroke="rgba(255,255,255,0.08)" strokeWidth="0.6" strokeDasharray="2 2" />}
                <circle cx="10" cy="10" r="7" fill={isDone ? `${col}20` : isActive ? `${col}15` : "rgba(255,255,255,0.04)"} stroke={isDone || isActive ? col : "rgba(255,255,255,0.15)"} strokeWidth={isActive ? "1.2" : "0.7"} style={{ transition: "all 0.4s cubic-bezier(0.22,1,0.36,1)" }} />
                {isDone ? (
                  <text x="10" y="13.5" textAnchor="middle" fontFamily={MONO} fontSize="7" fill={col} style={{ animation: "brw-check 0.3s cubic-bezier(0.22,1,0.36,1)" }}>✓</text>
                ) : (
                  <text x="10" y="13.5" textAnchor="middle" fontFamily={MONO} fontSize="7" fill={isActive ? col : "rgba(255,255,255,0.22)"}>{s.icon}</text>
                )}
                <text x="24" y="10.5" fontFamily={MONO} fontSize="7.5" fill={isActive ? col : isDone ? `${col}90` : "rgba(255,255,255,0.28)"} style={{ transition: "fill 0.4s" }}>{s.label}</text>
                <text x="24" y="19.5" fontFamily={MONO} fontSize="5.5" fill={isActive ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.16)"} style={{ transition: "fill 0.4s" }}>{s.detail}</text>
              </g>
            );
          })}
        </g>
        <rect x="14" y="148" width="292" height="12" rx="1.5" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.07)" strokeWidth="0.5" />
        <circle cx="24" cy="154" r="2.5" fill="rgba(0,210,120,0.80)" style={{ animation: "brw-cursor 1.4s ease-in-out infinite" }} />
        <text x="31" y="157.5" fontFamily={MONO} fontSize="5.5" fill="rgba(255,255,255,0.35)">Playwright · headless chromium · step {activeStep + 1}/5</text>
      </svg>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  ILLUSTRATION 4 — Observability (document processing pipeline)
// ════════════════════════════════════════════════════════════════════
function IlluObservability({ hovered }: { hovered: boolean }) {
  const [pipePos, setPipePos] = useState(0);
  const [outputs, setOutputs] = useState<{ label: string; col: string }[]>([]);
  useEffect(() => {
    let p = 0;
    let outs: { label: string; col: string }[] = [];
    const iv = setInterval(() => {
      p = (p + 1) % 100;
      setPipePos(p);
      if (p === 30 || p === 60 || p === 85) {
        const newOut = [{ label: "data.json", col: "#5ce0b8" }, { label: "report.pdf", col: "#EAEAEA" }, { label: "table.csv", col: "#f59e42" }][outs.length % 3];
        outs = [...outs.slice(-2), newOut];
        setOutputs([...outs]);
      }
      if (p === 99) { outs = []; setOutputs([]); }
    }, hovered ? 40 : 60);
    return () => clearInterval(iv);
  }, [hovered]);
  const stages = [{ label: "INGEST", x: 18, col: "#EAEAEA" }, { label: "PARSE", x: 98, col: "#BBBBBB" }, { label: "TRANSFORM", x: 178, col: "#5ce0b8" }, { label: "OUTPUT", x: 258, col: "#f59e42" }];
  const docTypes = ["PDF", "DOCX", "XLSX", "CSV"];
  const docColors = ["#EAEAEA", "#BBBBBB", "#5ce0b8", "#f59e42"];
  return (
    <div style={{ width: "100%", height: "100%", minHeight: 170, position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <style>{`
        @keyframes fp-pulse { 0%,100%{opacity:0.6} 50%{opacity:1} }
        @keyframes fp-out { 0%{transform:translateY(8px);opacity:0} 100%{transform:translateY(0);opacity:1} }
      `}</style>
      <svg width="100%" height="100%" viewBox="0 0 320 170" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="fp-grid" width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.35" />
          </pattern>
          <linearGradient id="fp-pipe" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#EAEAEA" stopOpacity="0.4" />
            <stop offset="50%" stopColor="#BBBBBB" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#f59e42" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <rect width="320" height="170" fill="url(#fp-grid)" />
        {docTypes.map((dt, i) => (
          <g key={`obs-doc-${dt}`} transform={`translate(${4 + i * 3}, ${14 + i * 4})`} opacity={0.55 + i * 0.06}>
            <rect x="0" y="0" width="28" height="36" rx="2" fill={`${docColors[i]}10`} stroke={docColors[i]} strokeWidth="0.7" opacity={0.6 + i * 0.08} />
            <path d="M 19 0 L 28 9 L 19 9 Z" fill={`${docColors[i]}30`} stroke={docColors[i]} strokeWidth="0.5" opacity="0.7" />
            <path d="M 19 0 L 28 9 L 19 9" fill="none" stroke={docColors[i]} strokeWidth="0.5" />
            <text x="14" y="26" textAnchor="middle" fontFamily={MONO} fontSize="5.5" fill={docColors[i]} opacity="0.85">{dt}</text>
          </g>
        ))}
        <rect x="50" y="78" width="256" height="6" rx="3" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
        <rect x="50" y="78" width={`${pipePos * 2.56}`} height="6" rx="3" fill="url(#fp-pipe)" style={{ transition: "width 0.05s linear" }} />
        {stages.map((st, i) => {
          const pct = pipePos / 100;
          const stPct = i / 3;
          const isActive = pct >= stPct - 0.05 && pct < stPct + 0.25;
          return (
            <g key={`obs-stage-${st.label}`} transform={`translate(${st.x + 26}, 62)`}>
              <rect x="-18" y="0" width="36" height="36" rx="2" fill={isActive ? `${st.col}14` : "rgba(255,255,255,0.025)"} stroke={st.col} strokeWidth={isActive ? "0.9" : "0.45"} opacity={isActive ? 1 : 0.45} style={{ transition: "all 0.4s" }} />
              {([[-18, 0], [18, 0], [-18, 36], [18, 36]] as [number, number][]).map(([cx2, cy2], ci) => (
                <g key={`obs-stage-corner-${st.label}-${ci}`}>
                  <line x1={cx2} y1={cy2} x2={cx2 + [1, -1, 1, -1][ci] * 4} y2={cy2} stroke={st.col} strokeWidth="0.6" opacity={isActive ? 0.70 : 0.25} />
                  <line x1={cx2} y1={cy2} x2={cx2} y2={cy2 + [1, 1, -1, -1][ci] * 4} stroke={st.col} strokeWidth="0.6" opacity={isActive ? 0.70 : 0.25} />
                </g>
              ))}
              <text x="0" y="22" textAnchor="middle" fontFamily={MONO} fontSize="6" fill={st.col} opacity={isActive ? 0.90 : 0.40} style={{ transition: "opacity 0.4s" }}>{st.label}</text>
              {isActive && <circle cx="0" cy="18" r="3" fill={st.col} opacity="0.6" style={{ animation: "fp-pulse 0.8s ease-in-out infinite" }} />}
              {i < 3 && <line x1="18" y1="18" x2="38" y2="18" stroke={st.col} strokeWidth="0.6" strokeDasharray="2 3" opacity="0.35" />}
            </g>
          );
        })}
        <g transform={`translate(${50 + pipePos * 2.56 - 5}, 75)`}>
          <rect x="0" y="0" width="10" height="12" rx="1" fill="rgba(255,255,255,0.85)" opacity="0.55" />
          <path d="M 7 0 L 10 3 L 7 3 Z" fill="rgba(255,255,255,0.5)" />
        </g>
        <g transform="translate(290, 24)">
          {outputs.map((o, i) => (
            <g key={`obs-output-${o.label}-${i}`} transform={`translate(0, ${i * 34})`} style={{ animation: "fp-out 0.35s cubic-bezier(0.22,1,0.36,1)" }}>
              <rect x="0" y="0" width="26" height="30" rx="1.5" fill={`${o.col}10`} stroke={o.col} strokeWidth="0.8" opacity="0.85" />
              <text x="13" y="19" textAnchor="middle" fontFamily={MONO} fontSize="5" fill={o.col} opacity="0.80">{o.label}</text>
            </g>
          ))}
        </g>
        <rect x="14" y="148" width="292" height="12" rx="1.5" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.07)" strokeWidth="0.5" />
        <text x="22" y="157.5" fontFamily={MONO} fontSize="5.5" fill="rgba(255,255,255,0.30)">pipeline · streaming · {outputs.length} outputs generated</text>
      </svg>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  ILLUSTRATION 5 — Global Deployment (live operations center)
// ════════════════════════════════════════════════════════════════════
function IlluGlobal({ hovered }: { hovered: boolean }) {
  const [, force] = useState(0);
  const tickRef = useRef(0);
  const histRef = useRef<{ cpu: number[]; mem: number[]; req: number[] }>({ cpu: [], mem: [], req: [] });
  const [alerts, setAlerts] = useState<{ msg: string; col: string; id: number }[]>([]);
  useEffect(() => {
    const iv = setInterval(() => {
      const nt = tickRef.current + 1;
      tickRef.current = nt;
      const h = histRef.current;
      h.cpu.push(0.3 + Math.sin(nt * 0.18) * 0.25 + Math.random() * 0.15);
      h.mem.push(0.5 + Math.sin(nt * 0.12) * 0.18 + Math.random() * 0.08);
      h.req.push(0.2 + Math.abs(Math.sin(nt * 0.25)) * 0.60 + Math.random() * 0.12);
      if (h.cpu.length > 40) { h.cpu.shift(); h.mem.shift(); h.req.shift(); }
      if (nt % 18 === 0) setAlerts((a) => [...a.slice(-1), { msg: "p95 latency > 120ms", col: "#f59e42", id: nt }]);
      if (nt % 30 === 0) setAlerts([]);
      force((n) => n + 1);
    }, hovered ? 60 : 100);
    return () => clearInterval(iv);
  }, [hovered]);
  const h = histRef.current;
  const mkPath = (data: number[], x0: number, y0: number, w: number, h2: number, max = 1) => {
    if (!data.length) return "";
    const pts = data.map((v, i) => `${x0 + (i / Math.max(data.length - 1, 1)) * w},${y0 - (v / max) * h2}`);
    return "M " + pts.join(" L ");
  };
  const panels = [{ label: "CPU", color: "#EAEAEA", data: h.cpu, y: 28, max: 1 }, { label: "MEM", color: "#5ce0b8", data: h.mem, y: 72, max: 1 }, { label: "REQ/s", color: "#BBBBBB", data: h.req, y: 116, max: 1 }];
  return (
    <div style={{ width: "100%", height: "100%", minHeight: 170, position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <style>{`
        @keyframes obs-alert { 0%{transform:translateX(12px);opacity:0} 100%{transform:translateX(0);opacity:1} }
        @keyframes obs-dot { 0%,100%{opacity:0.5} 50%{opacity:1} }
      `}</style>
      <svg width="100%" height="100%" viewBox="0 0 320 170" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="obs-grid" width="14" height="14" patternUnits="userSpaceOnUse">
            <path d="M 14 0 L 0 0 0 14" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.3" />
          </pattern>
        </defs>
        <rect width="320" height="170" fill="url(#obs-grid)" />
        <rect x="12" y="10" width="200" height="12" rx="1.5" fill="rgba(255,255,255,0.025)" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
        <circle cx="20" cy="16" r="2.5" fill="rgba(0,210,120,0.80)" style={{ animation: "obs-dot 1.6s ease-in-out infinite" }} />
        <text x="27" y="19.5" fontFamily={MONO} fontSize="6" fill="rgba(255,255,255,0.35)">renderops · operations center · live</text>
        {panels.map((p, pi) => {
          const panH = 32, panW = 200;
          const path = mkPath(p.data, 52, p.y + panH - 4, panW - 56, panH - 8, p.max);
          const lastVal = p.data[p.data.length - 1] || 0;
          return (
            <g key={`metrics-panel-${p.label}`}>
              <rect x="12" y={p.y} width={panW} height={panH} rx="1.5" fill="rgba(255,255,255,0.018)" stroke={p.color} strokeWidth="0.45" opacity="0.7" />
              <text x="20" y={p.y + 12} fontFamily={MONO} fontSize="6.5" fill={p.color} opacity="0.80">{p.label}</text>
              <text x="20" y={p.y + 24} fontFamily={MONO} fontSize="7.5" fill={p.color} opacity="0.95">{Math.round(lastVal * 100)}%</text>
              {path && <path d={path} fill="none" stroke={p.color} strokeWidth="1.0" opacity="0.65" />}
              {path && <path d={path + ` L ${52 + (panW - 56)},${p.y + panH - 4} L 52,${p.y + panH - 4} Z`} fill={p.color} opacity="0.055" />}
              {p.data.length > 0 && <circle cx={52 + panW - 56} cy={p.y + panH - 4 - (lastVal / p.max) * (panH - 8)} r="2.2" fill={p.color} opacity="0.90" style={{ animation: "obs-dot 1.2s ease-in-out infinite" }} />}
              {[0.25, 0.5, 0.75].map((f, fi) => (
                <line key={`metrics-grid-${p.label}-${fi}`} x1="52" y1={p.y + panH - 4 - f * (panH - 8)} x2={52 + panW - 56} y2={p.y + panH - 4 - f * (panH - 8)} stroke={p.color} strokeWidth="0.3" strokeDasharray="2 5" opacity="0.25" />
              ))}
            </g>
          );
        })}
        <rect x="222" y="28" width="88" height="120" rx="2" fill="rgba(255,255,255,0.018)" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
        <text x="266" y="42" textAnchor="middle" fontFamily={MONO} fontSize="5.5" fill="rgba(255,255,255,0.28)">ALERTS</text>
        <line x1="222" y1="46" x2="310" y2="46" stroke="rgba(255,255,255,0.07)" strokeWidth="0.5" />
        {alerts.map((al, i) => (
          <g key={`${al.id}-${i}`} transform={`translate(226, ${56 + i * 24})`} style={{ animation: "obs-alert 0.4s cubic-bezier(0.22,1,0.36,1)" }}>
            <rect x="0" y="0" width="80" height="18" rx="1" fill={`${al.col}12`} stroke={al.col} strokeWidth="0.5" opacity="0.80" />
            <circle cx="6" cy="9" r="2" fill={al.col} opacity="0.80" />
            <text x="12" y="12.5" fontFamily={MONO} fontSize="4.8" fill={al.col} opacity="0.85">{al.msg}</text>
          </g>
        ))}
        {alerts.length === 0 && <text x="266" y="90" textAnchor="middle" fontFamily={MONO} fontSize="5.5" fill="rgba(255,255,255,0.15)">no alerts</text>}
        <rect x="12" y="152" width="296" height="10" rx="1.5" fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
        <text x="18" y="159.5" fontFamily={MONO} fontSize="5.5" fill="rgba(255,255,255,0.25)">traces · logs · metrics · retention 30d</text>
      </svg>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  ILLUSTRATION 6 — Security (central hub connecting services)
// ════════════════════════════════════════════════════════════════════
function IlluSecurity({ hovered }: { hovered: boolean }) {
  const [syncIdx, setSyncIdx] = useState(0);
  useEffect(() => {
    let i = 0;
    const iv = setInterval(() => {
      i = (i + 1) % 6;
      setSyncIdx(i);
    }, hovered ? 500 : 800);
    return () => clearInterval(iv);
  }, [hovered]);
  const services = [
    { label: "Stripe", icon: "$", color: "#5ce0b8", angle: 270 },
    { label: "GitHub", icon: "⎇", color: "#BBBBBB", angle: 330 },
    { label: "Slack", icon: "#", color: "#f59e42", angle: 30 },
    { label: "Postgres", icon: "⬡", color: "#EAEAEA", angle: 90 },
    { label: "S3", icon: "≋", color: "#f472b6", angle: 150 },
    { label: "Notion", icon: "N", color: "#A3A3A3", angle: 210 },
  ];
  const CX = 100, CY = 82, R = 58;
  const svgNum = (value: number) => Number(value.toFixed(3));
  const polar = (angle: number, r: number) => ({
    x: svgNum(CX + Math.cos(((angle - 90) * Math.PI) / 180) * r),
    y: svgNum(CY + Math.sin(((angle - 90) * Math.PI) / 180) * r),
  });
  return (
    <div style={{ width: "100%", height: "100%", minHeight: 170, position: "relative", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <style>{`
        @keyframes int-spin { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
        @keyframes int-sync { 0%{stroke-dashoffset:80} 100%{stroke-dashoffset:0} }
      `}</style>
      <svg width="100%" height="100%" viewBox="0 0 320 170" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <pattern id="int-grid" width="18" height="18" patternUnits="userSpaceOnUse">
            <path d="M 18 0 L 0 0 0 18" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.35" />
          </pattern>
          <radialGradient id="int-center-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </radialGradient>
        </defs>
        <rect width="320" height="170" fill="url(#int-grid)" />
        {services.map((sv, i) => {
          const pos = polar(sv.angle, R);
          const isActive = syncIdx === i;
          const lx = svgNum(CX + Math.cos(((sv.angle - 90) * Math.PI) / 180) * (R + 22));
          const ly = svgNum(CY + Math.sin(((sv.angle - 90) * Math.PI) / 180) * (R + 22));
          return (
            <g key={`global-node-${sv.label}`}>
              <line x1={CX} y1={CY} x2={pos.x} y2={pos.y} stroke={sv.color} strokeWidth={isActive ? "1.0" : "0.45"} strokeDasharray={isActive ? "none" : "3 5"} opacity={isActive ? 0.75 : 0.22} style={{ transition: "all 0.5s cubic-bezier(0.22,1,0.36,1)" }} />
              {isActive && (
                <circle r="2.5" fill={sv.color} opacity="0.85">
                  <animateMotion dur="0.5s" repeatCount="1" path={`M ${CX} ${CY} L ${pos.x} ${pos.y}`} />
                </circle>
              )}
              <circle cx={pos.x} cy={pos.y} r="14" fill={isActive ? `${sv.color}15` : "rgba(255,255,255,0.025)"} stroke={sv.color} strokeWidth={isActive ? "0.9" : "0.5"} opacity={isActive ? 1 : 0.50} style={{ transition: "all 0.4s cubic-bezier(0.22,1,0.36,1)" }} />
              <text x={pos.x} y={pos.y + 1} textAnchor="middle" dominantBaseline="middle" fontFamily={MONO} fontSize="8" fill={sv.color} opacity={isActive ? 0.95 : 0.55}>{sv.icon}</text>
              <text x={lx} y={ly} textAnchor="middle" dominantBaseline="middle" fontFamily={MONO} fontSize="5.5" fill={sv.color} opacity={isActive ? 0.80 : 0.30}>{sv.label}</text>
            </g>
          );
        })}
        <circle cx={CX} cy={CY} r="22" fill="url(#int-center-glow)" />
        <circle cx={CX} cy={CY} r="16" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.55)" strokeWidth="0.8" />
        <circle cx={CX} cy={CY} r="22" fill="none" stroke="rgba(255,255,255,0.20)" strokeWidth="0.5" strokeDasharray="4 4" style={{ animation: "int-spin 12s linear infinite", transformOrigin: `${CX}px ${CY}px` }} />
        <text x={CX} y={CY + 1} textAnchor="middle" dominantBaseline="middle" fontFamily={MONO} fontSize="7" fill="rgba(255,255,255,0.90)">core</text>
        <text x={CX} y={CY + 11} textAnchor="middle" dominantBaseline="middle" fontFamily={MONO} fontSize="5" fill="rgba(255,255,255,0.30)">hub</text>
        <g transform="translate(204, 18)">
          <rect x="0" y="0" width="106" height="134" rx="2" fill="rgba(255,255,255,0.018)" stroke="rgba(255,255,255,0.08)" strokeWidth="0.5" />
          <text x="53" y="14" textAnchor="middle" fontFamily={MONO} fontSize="5.5" fill="rgba(255,255,255,0.28)">CONNECTIONS</text>
          <line x1="0" y1="20" x2="106" y2="20" stroke="rgba(255,255,255,0.06)" strokeWidth="0.5" />
          {services.map((sv, i) => {
            const isSync = syncIdx === i;
            return (
              <g key={`global-row-${sv.label}`} transform={`translate(8, ${26 + i * 18})`}>
                {isSync && <rect x="0" y="0" width="98" height="14" rx="1" fill={`${sv.color}08`} style={{ animation: "int-sync 0.4s ease-out" }} />}
                <circle cx="5" cy="5" r="3" fill={isSync ? sv.color : "rgba(255,255,255,0.14)"} style={{ transition: "fill 0.4s" }} />
                <text x="14" y="8.5" fontFamily={MONO} fontSize="6" fill={isSync ? sv.color : "rgba(255,255,255,0.28)"} style={{ transition: "fill 0.4s" }}>{sv.label}</text>
                <text x="90" y="8.5" textAnchor="end" fontFamily={MONO} fontSize="5.5" fill={isSync ? "rgba(0,210,120,0.85)" : "rgba(255,255,255,0.22)"}>{isSync ? "syncing" : "active"}</text>
              </g>
            );
          })}
        </g>
        <text x="14" y="162" fontFamily={MONO} fontSize="5.5" fill="rgba(255,255,255,0.20)">6 integrations · webhook · oauth2 · rest</text>
      </svg>
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  FEATURE PILL
// ════════════════════════════════════════════════════════════════════
const PILL_ILLUS: Record<string, ({ hovered }: { hovered: boolean }) => React.JSX.Element> = {
  "API Execution": IlluAPIExecution,
  "Persistent Storage": IlluStorage,
  "Runtime Ecosystem": IlluRuntime,
  "Observability": IlluObservability,
  "Global Deployment": IlluGlobal,
  "Security": IlluSecurity,
};

function FeaturePill({ label, desc, delay = 0, floatDelay = 0 }: { label: string; desc: string; delay?: number; floatDelay?: number }) {
  const [selfHov, setSelfHov] = useState(false);
  const IlluComp = PILL_ILLUS[label];
  return (
    <motion.div
      onHoverStart={() => setSelfHov(true)}
      onHoverEnd={() => setSelfHov(false)}
      initial={{ opacity: 0, y: 30, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -4, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } }}
      transition={{ duration: 0.95, delay, ease: [0.165, 0.84, 0.44, 1] }}
      style={{ padding: 0, background: selfHov ? C.cardBgHov : C.cardBg, border: `1px solid ${selfHov ? C.borderHov : C.border}`, borderRadius: 16, cursor: "default", display: "flex", flexDirection: "column", overflow: "hidden", position: "relative", minHeight: 380, transformOrigin: "center center", boxShadow: selfHov ? C.cardShadowHov : C.cardShadow, transition: "background 0.4s cubic-bezier(0.22,1,0.36,1), border-color 0.4s cubic-bezier(0.22,1,0.36,1), box-shadow 0.4s cubic-bezier(0.22,1,0.36,1)" }}
    >
      {/* corner brackets */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2 }}>
        {([["top", "left"], ["top", "right"], ["bottom", "left"], ["bottom", "right"]] as [string, string][]).map(([v, hh]) => (
          <div key={v + hh} style={{ position: "absolute", [v]: 0, [hh]: 0, width: 10, height: 10, borderTop: v === "top" ? `1.5px solid rgba(255,255,255,${selfHov ? 0.65 : 0.30})` : "none", borderBottom: v === "bottom" ? `1.5px solid rgba(255,255,255,${selfHov ? 0.65 : 0.30})` : "none", borderLeft: hh === "left" ? `1.5px solid rgba(255,255,255,${selfHov ? 0.65 : 0.30})` : "none", borderRight: hh === "right" ? `1.5px solid rgba(255,255,255,${selfHov ? 0.65 : 0.30})` : "none", transition: "border-color 0.4s" } as React.CSSProperties} />
        ))}
      </div>

      {IlluComp && (
        <div className="feat-illus-wrap" style={{ position: "relative", zIndex: 1, borderBottom: `1px solid rgba(255,255,255,${selfHov ? 0.10 : 0.06})`, overflow: "hidden", height: 170, flexShrink: 0, animation: `feat-float ${4.8 + floatDelay * 0.18}s cubic-bezier(0.445, 0.05, 0.55, 0.95) ${floatDelay * 0.55}s infinite`, transition: "border-color 0.4s" }}>
          <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0, background: `radial-gradient(ellipse 85% 75% at 50% 60%, rgba(255,255,255,${selfHov ? 0.18 : 0.08}) 0%, transparent 68%)`, transition: "background 0.5s" }} />
          <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", filter: `brightness(${selfHov ? 1.7 : 1.4}) contrast(1.08) saturate(1.18)`, transition: "filter 0.45s", zIndex: 1 }}>
            <IlluComp hovered={selfHov} />
          </div>
        </div>
      )}

      <div style={{ padding: "28px 30px 32px", position: "relative", zIndex: 1, flex: 1 }}>
        <div style={{ display: "inline-flex", alignItems: "center", gap: 7, fontFamily: C.mono, fontSize: 9, letterSpacing: ".16em", textTransform: "uppercase", color: `rgba(255,255,255,${selfHov ? 0.85 : 0.60})`, marginBottom: 14, transition: "color 0.3s" }}>
          <div style={{ width: 4, height: 4, borderRadius: "50%", background: `rgba(255,255,255,${selfHov ? 1 : 0.70})`, transition: "background 0.3s", flexShrink: 0 }} />
          {label}
        </div>
        <div style={{ fontSize: "clamp(14px, 1.2vw, 16px)", fontWeight: 500, letterSpacing: "-.020em", color: `rgba(255,255,255,${selfHov ? 1.0 : 0.92})`, fontFamily: MONO, lineHeight: 1.22, marginBottom: 12, transition: "color 0.3s" }}>{label}</div>
        <div style={{ fontSize: 13, lineHeight: 1.78, color: `rgba(255,255,255,${selfHov ? 0.65 : 0.48})`, fontFamily: MONO, maxWidth: 320, transition: "color 0.4s" }}>{desc}</div>
      </div>

      <motion.div animate={{ opacity: selfHov ? 1 : 0 }} transition={{ duration: 0.4 }} style={{ position: "absolute", top: 0, left: 0, right: 0, height: 1, background: "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.90) 50%, transparent 100%)", pointerEvents: "none", zIndex: 3 }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 120, background: `radial-gradient(ellipse 80% 100% at 50% 100%, rgba(255,255,255,${selfHov ? 0.05 : 0.02}) 0%, transparent 70%)`, pointerEvents: "none", zIndex: 0, transition: "background 0.5s" }} />
    </motion.div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  SECTION
// ════════════════════════════════════════════════════════════════════
export function Infrastructure() {
  const features = [
    { label: "API Execution", desc: "Sub-50ms response. Agents react to real-time events with full stdio streaming to any consumer." },
    { label: "Persistent Storage", desc: "Mount cloud-synced volumes across executions. Agent memory, datasets, and databases — always available." },
    { label: "Runtime Ecosystem", desc: "Python, Node, Bash, and Go — fully supported. Install any package from pip, npm, brew, or apt instantly." },
    { label: "Observability", desc: "Live CPU, memory, and network I/O. Deep visibility into every invocation — logs, metrics, traces." },
    { label: "Global Deployment", desc: "10+ edge regions with pre-warmed sandbox pools. Your agents never wait for cold infrastructure." },
    { label: "Security", desc: "Firecracker microVMs provide hardware-level isolation. No shared memory, no escape vectors." },
  ];

  return (
    <section style={{ padding: "96px 48px", position: "relative", zIndex: 1, borderTop: `1px solid ${C.border}`, background: C.bg, overflow: "hidden" }}>
      <style>{`
        @keyframes feat-float {
          0%   { transform: translate3d(0, 0px, 0) rotate3d(0,1,0,0deg); filter: brightness(1.0); }
          25%  { transform: translate3d(0, -4px, 0) rotate3d(0,1,0,0.3deg); filter: brightness(1.05); }
          50%  { transform: translate3d(0, -8px, 0) rotate3d(0,1,0,0deg); filter: brightness(1.08); }
          75%  { transform: translate3d(0, -4px, 0) rotate3d(0,1,0,-0.3deg); filter: brightness(1.05); }
          100% { transform: translate3d(0, 0px, 0) rotate3d(0,1,0,0deg); filter: brightness(1.0); }
        }
      `}</style>

      {/* background glows */}
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        <div style={{ position: "absolute", top: "-10%", left: "50%", transform: "translateX(-50%)", width: 900, height: 600, background: "radial-gradient(ellipse 70% 60% at 50% 20%, rgba(255,255,255,0.06) 0%, transparent 70%)" }} />
        <div style={{ position: "absolute", bottom: "0%", left: "20%", width: 600, height: 400, background: "radial-gradient(ellipse at center, rgba(255,255,255,0.04) 0%, transparent 70%)", filter: "blur(60px)" }} />
      </div>

      <div style={{ maxWidth: 1280, margin: "0 auto", position: "relative", zIndex: 1 }}>
        <div style={{ marginBottom: 72 }}>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} style={{ fontFamily: C.mono, fontSize: 9, letterSpacing: ".20em", textTransform: "uppercase", color: C.muted, marginBottom: 20 }}>
            Infrastructure
          </motion.div>
          <motion.h2 initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.0, delay: 0.06, ease: [0.22, 1, 0.36, 1] }} style={{ fontSize: "clamp(30px, 4.8vw, 64px)", fontWeight: 400, letterSpacing: "-0.030em", lineHeight: 1.06, fontFamily: MONO, marginBottom: 16, maxWidth: 680 }}>
            Everything AI Agents Need.
          </motion.h2>
          <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }} style={{ fontSize: 15, lineHeight: 1.65, fontFamily: MONO, color: C.body, maxWidth: 520, margin: 0 }}>
            Purpose-built infrastructure for modern AI workloads.
          </motion.p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
          {features.map((f, i) => (
            <FeaturePill key={f.label} {...f} delay={0.22 + i * 0.07} floatDelay={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
