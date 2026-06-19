"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";

const MONO = "'Geist Mono', ui-monospace, monospace";
const GREEN = "rgba(74, 222, 128, 0.90)";      // checkmarks / arrows
const GREEN_DIM = "rgba(74, 222, 128, 0.55)";  // subtle green accents

const SNIPPETS = [
  [
    { n: "01", kw: "import",  rest: " renderops from '@renderops/sdk'" },
    { n: "02", kw: "",        rest: "" },
    { n: "03", kw: "const",   rest: " sbx = await renderops.create()" },
    { n: "04", kw: "const",   rest: " result = await sbx.run(`" },
    { n: "05", kw: "  ",      rest: "import pandas as pd" },
    { n: "06", kw: "  ",      rest: "df = pd.read_csv('/data/sales.csv')" },
    { n: "07", kw: "  ",      rest: "print(df.describe())" },
    { n: "08", kw: "`)",      rest: "" },
    { n: "09", kw: "",        rest: "" },
    { n: "10", kw: "await",   rest: " sbx.close()" },
  ],
  [
    { n: "01", kw: "from",    rest: " renderops import Sandbox" },
    { n: "02", kw: "",        rest: "" },
    { n: "03", kw: "with",    rest: " Sandbox() as sbx:" },
    { n: "04", kw: "    ",    rest: "result = sbx.run(" },
    { n: "05", kw: "    ",    rest: '    "import numpy as np"' },
    { n: "06", kw: "    ",    rest: '    "print(np.random.randn(5))"' },
    { n: "07", kw: "    )",   rest: "" },
    { n: "08", kw: "    ",    rest: "print(result.stdout)" },
    { n: "09", kw: "",        rest: "" },
    { n: "10", kw: "# → ",   rest: "[ 0.43  -1.21   0.87   1.04  -0.62]" },
  ],
];

const INTEGRATIONS = [
  "OpenAI", "Anthropic", "LangChain", "LlamaIndex",
  "CrewAI", "AutoGen", "Vertex AI", "AWS Bedrock",
];

export function SDK() {
  const [tab, setTab] = useState(0);
  const [vis, setVis] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  const lines = SNIPPETS[tab];

  useEffect(() => {
    setVis(0);
    if (!inView) return;
    const timeouts = lines.map((_, i) =>
      setTimeout(() => setVis(i + 1), i * 140 + 300)
    );
    return () => timeouts.forEach(clearTimeout);
  }, [inView, tab]);

  return (
    <section style={{ borderTop: "1px solid rgba(255,255,255,0.08)", position: "relative", overflow: "hidden" }}>
      {/* Top glow */}
      <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 900, height: 1, boxShadow: "0 0 120px 2px rgba(255,255,255,0.10)", pointerEvents: "none" }} />

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "96px 48px 80px", position: "relative", zIndex: 1 }}>

        {/* ── Header ── */}
        <div style={{ textAlign: "center", marginBottom: 56 }}>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            style={{ display: "inline-flex", alignItems: "center", gap: 8, fontFamily: MONO, fontSize: 9, letterSpacing: ".22em", textTransform: "uppercase", color: "rgba(255,255,255,0.90)", border: "1px solid rgba(255,255,255,0.28)", background: "rgba(255,255,255,0.08)", padding: "5px 12px", marginBottom: 28 }}
          >
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: GREEN, display: "inline-block", boxShadow: `0 0 8px ${GREEN_DIM}` }} />
            SDK — Start Building
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            style={{ fontSize: "clamp(36px, 5vw, 66px)", fontWeight: 400, letterSpacing: "-0.025em", lineHeight: 1.07, fontFamily: MONO, marginBottom: 18, color: "rgba(255,255,255,0.97)" }}
          >
            Two lines to your
            <br />
            <span style={{ color: "#ffffff" }}>first sandbox.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.09, ease: [0.16, 1, 0.3, 1] }}
            style={{ fontSize: 13.5, color: "rgba(255,255,255,0.62)", lineHeight: 1.78, fontFamily: MONO, maxWidth: 480, margin: "0 auto" }}
          >
            Full TypeScript and Python SDKs. Ship your first isolated agent execution
            in under 5 minutes — no infra expertise required.
          </motion.p>
        </div>

        {/* ── Code editor ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          style={{ border: "1px solid rgba(255,255,255,0.13)", background: "#060606", boxShadow: "0 0 0 1px rgba(255,255,255,0.04), 0 48px 120px rgba(0,0,0,0.72), 0 0 100px rgba(255,255,255,0.06)", overflow: "hidden", borderRadius: 4, width: "100%" }}
        >
          {/* Editor header */}
          <div style={{ display: "flex", alignItems: "center", borderBottom: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.018)", padding: "0 20px", gap: 0, height: 44 }}>
            <div style={{ display: "flex", gap: 7, alignItems: "center", marginRight: 24 }}>
              {["#ff5f57", "#febc2e", "#28c840"].map((col, i) => (
                <div key={i} style={{ width: 11, height: 11, borderRadius: "50%", background: col, opacity: 0.75 }} />
              ))}
            </div>
            {["TypeScript", "Python"].map((tt, i) => (
              <button
                key={tt}
                onClick={() => setTab(i)}
                style={{ fontFamily: MONO, fontSize: 11, letterSpacing: ".06em", padding: "12px 22px", background: "transparent", border: "none", cursor: "pointer", color: tab === i ? "rgba(255,255,255,0.90)" : "rgba(255,255,255,0.45)", borderBottom: tab === i ? "1.5px solid rgba(255,255,255,0.60)" : "1.5px solid transparent", marginBottom: -1, transition: "color .2s" }}
              >
                {tt}
              </button>
            ))}
            <div style={{ flex: 1 }} />
            <span style={{ fontFamily: MONO, fontSize: 10, color: "rgba(255,255,255,0.38)", letterSpacing: ".08em" }}>
              sandbox.{tab === 0 ? "ts" : "py"}
            </span>
          </div>

          {/* Code body */}
          <div ref={ref} style={{ padding: "32px 36px 36px", fontFamily: MONO, fontSize: 14.5, lineHeight: 2.0, textAlign: "left", minHeight: 340 }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                {lines.slice(0, vis).map((l, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                    style={{ display: "flex", gap: 28 }}
                  >
                    <span style={{ color: "rgba(255,255,255,0.14)", userSelect: "none", minWidth: 22, textAlign: "right" }}>{l.n}</span>
                    <span>
                      <span style={{ color: "#C8C8C8" }}>{l.kw}</span>
                      <span style={{ color: "rgba(255,255,255,0.65)" }}>{l.rest}</span>
                    </span>
                  </motion.div>
                ))}
                {vis >= lines.length && (
                  <span style={{ color: GREEN_DIM, animation: "blink 1s step-end infinite" }}>▋</span>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Editor footer */}
          <div style={{ borderTop: "1px solid rgba(255,255,255,0.07)", padding: "10px 20px", display: "flex", alignItems: "center", gap: 20, background: "rgba(255,255,255,0.012)" }}>
            <span style={{ fontFamily: MONO, fontSize: 10, color: GREEN, letterSpacing: ".08em" }}>● RUNTIME READY</span>
            <span style={{ fontFamily: MONO, fontSize: 10, color: "rgba(255,255,255,0.28)", letterSpacing: ".06em" }}>47ms cold start</span>
            <div style={{ flex: 1 }} />
            <span style={{ fontFamily: MONO, fontSize: 10, color: "rgba(255,255,255,0.50)", letterSpacing: ".06em" }}>renderops v2.4.1</span>
          </div>
        </motion.div>

        {/* ── Bottom row: 3 columns ── */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          style={{ marginTop: 36, display: "grid", gridTemplateColumns: "auto 1fr auto", gap: "0 56px", alignItems: "start" }}
        >
          {/* Col 1 — install command boxes */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8, minWidth: 280 }}>
            {["npm install @renderops/sdk", "pip install renderops"].map((cmd) => (
              <div
                key={cmd}
                style={{ display: "flex", alignItems: "center", gap: 0, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.10)", padding: "10px 14px" }}
              >
                <span style={{ fontFamily: MONO, fontSize: 11, color: GREEN_DIM, marginRight: 10, userSelect: "none" }}>$</span>
                <span style={{ fontFamily: MONO, fontSize: 11, color: "rgba(255,255,255,0.78)", letterSpacing: ".02em", flex: 1 }}>{cmd}</span>
                <span style={{ fontFamily: MONO, fontSize: 9, color: "rgba(255,255,255,0.25)", letterSpacing: ".12em", marginLeft: 12, cursor: "pointer" }}>COPY</span>
              </div>
            ))}
          </div>

          {/* Col 2 — feature list */}
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {[
              { icon: "⬇", text: "npm install @renderops/sdk",   iconColor: GREEN },
              { icon: "⬇", text: "pip install renderops",         iconColor: GREEN },
              { icon: "✓", text: "TypeScript types included",      iconColor: GREEN, textColor: GREEN },
              { icon: "✓", text: "Python stubs ready",             iconColor: GREEN, textColor: GREEN },
              { icon: "◆", text: "REST + WebSocket APIs",          iconColor: "rgba(255,255,255,0.40)" },
            ].map(({ icon, text, iconColor, textColor }) => (
              <div key={text} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontFamily: MONO, fontSize: 11, color: iconColor, lineHeight: 1, width: 14, textAlign: "center", flexShrink: 0 }}>{icon}</span>
                <span style={{ fontFamily: MONO, fontSize: 11, color: textColor ?? "rgba(255,255,255,0.55)", letterSpacing: ".03em" }}>{text}</span>
              </div>
            ))}
          </div>

          {/* Col 3 — CTAs */}
          <div style={{ display: "flex", flexDirection: "row", gap: 14, alignItems: "center", flexShrink: 0 }}>
            <a
              href="/docs"
              style={{ fontFamily: MONO, fontSize: 11.5, color: "#000", textDecoration: "none", background: "rgba(255,255,255,0.96)", padding: "13px 28px", letterSpacing: ".06em", display: "inline-flex", alignItems: "center", whiteSpace: "nowrap" }}
            >
              Quickstart Guide →
            </a>
            <a
              href="/docs/api"
              style={{ fontFamily: MONO, fontSize: 11.5, color: "rgba(255,255,255,0.60)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 8, whiteSpace: "nowrap", letterSpacing: ".04em" }}
            >
              <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 10 }}>◆</span> Full API Reference
            </a>
          </div>
        </motion.div>
      </div>

      {/* ── Integrates with — static pill row ── */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.1 }}
        style={{ borderTop: "1px solid rgba(255,255,255,0.07)", padding: "28px 48px", display: "flex", alignItems: "center", gap: 24, maxWidth: 1100, margin: "0 auto", flexWrap: "wrap" }}
      >
        <span style={{ fontFamily: MONO, fontSize: 9, letterSpacing: ".20em", textTransform: "uppercase", color: "rgba(255,255,255,0.30)", flexShrink: 0, whiteSpace: "nowrap" }}>
          Integrates with
        </span>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {INTEGRATIONS.map((name) => (
            <span
              key={name}
              style={{ fontFamily: MONO, fontSize: 11, color: "rgba(255,255,255,0.75)", border: "1px solid rgba(255,255,255,0.18)", padding: "6px 14px", letterSpacing: ".04em", whiteSpace: "nowrap" }}
            >
              {name}
            </span>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
