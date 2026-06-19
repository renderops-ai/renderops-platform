"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

const FEATURES = [
  { icon: "⬡", text: "Firecracker microVM" },
  { icon: "◈", text: "10ms cold start" },
  { icon: "✦", text: "Hardware isolation" },
];

// ─── Sandbox Lifecycle ────────────────────────────────────────────────────────

const STEPS = [
  { id: "API_CALL",  label: "API Call",  sub: "renderops.create()",    icon: "→" },
  { id: "PROVISION", label: "Provision", sub: "Firecracker microVM",   icon: "⬡" },
  { id: "EXECUTE",   label: "Execute",   sub: "Isolated runtime",      icon: "▶" },
  { id: "RETURN",    label: "Return",    sub: "stdout · stderr · exit", icon: "↩" },
  { id: "TEARDOWN",  label: "Destroy",   sub: "Zero residue",          icon: "✕" },
];

function SandboxLifecycleDiagram() {
  const [activeStep, setActiveStep] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setActiveStep((s) => (s + 1) % STEPS.length), 1400);
    return () => clearInterval(iv);
  }, []);

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 0 }}>
      {STEPS.map((step, i) => (
        <div key={step.id} style={{ display: "contents" }}>
          <motion.div
            animate={{
              borderColor: i === activeStep ? "rgba(255,255,255,0.65)" : i < activeStep ? "rgba(255,255,255,0.25)" : "rgba(255,255,255,0.08)",
              background:  i === activeStep ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.02)",
              boxShadow:   i === activeStep ? "0 0 24px rgba(255,255,255,0.18), inset 0 0 18px rgba(255,255,255,0.05)" : "none",
            }}
            transition={{ duration: 0.35 }}
            style={{ border: "1px solid", borderRadius: 6, padding: "14px 10px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5, flex: "1 1 0", minWidth: 0, minHeight: 96, boxSizing: "border-box", position: "relative" }}
          >
            {i === activeStep && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0] }} transition={{ duration: 0.7, repeat: Infinity }}
                style={{ position: "absolute", inset: -1, borderRadius: 7, border: "1px solid rgba(255,255,255,0.45)", pointerEvents: "none" }} />
            )}
            <span style={{ fontFamily: "inherit", fontSize: 16, color: i === activeStep ? "#fff" : i < activeStep ? "rgba(255,255,255,0.50)" : "rgba(255,255,255,0.18)", transition: "color 0.35s" }}>{step.icon}</span>
            <span style={{ fontSize: 9, letterSpacing: ".12em", textTransform: "uppercase", color: i === activeStep ? "rgba(255,255,255,0.82)" : i < activeStep ? "rgba(255,255,255,0.38)" : "rgba(255,255,255,0.20)", transition: "color 0.35s" }}>{step.label}</span>
            <span style={{ fontSize: 8, letterSpacing: ".04em", color: i === activeStep ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.14)", transition: "color 0.35s", textAlign: "center", lineHeight: 1.4 }}>{step.sub}</span>
          </motion.div>
          {i < STEPS.length - 1 && (
            <div style={{ flex: "0 0 20px", height: 1, position: "relative", overflow: "hidden" }}>
              <div style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.07)" }} />
              {i < activeStep && <motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.4 }} style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.45)", transformOrigin: "left" }} />}
              {i === activeStep && <motion.div animate={{ scaleX: [0, 1] }} transition={{ duration: 1.4, repeat: Infinity }} style={{ position: "absolute", inset: 0, background: "rgba(255,255,255,0.25)", transformOrigin: "left" }} />}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ─── Live Instances ───────────────────────────────────────────────────────────

type Status = "running" | "complete" | "spawning";
const STATUS_COLOR: Record<Status, string> = { running: "rgba(80,210,140,0.85)", complete: "rgba(255,255,255,0.35)", spawning: "rgba(255,200,60,0.85)" };
const STATUS_DOT:   Record<Status, string> = { running: "rgba(80,210,140,1)",    complete: "rgba(255,255,255,0.25)", spawning: "rgba(255,200,60,1)" };

function LiveSandboxInstances() {
  const [instances, setInstances] = useState([
    { id: "sb-a9f2", status: "running"  as Status, lang: "python", ms: 38 },
    { id: "sb-c4e1", status: "running"  as Status, lang: "node",   ms: 12 },
    { id: "sb-7b3d", status: "complete" as Status, lang: "python", ms: 91 },
    { id: "sb-f21a", status: "spawning" as Status, lang: "bash",   ms: 0  },
  ]);
  useEffect(() => {
    const iv = setInterval(() => setInstances((prev) =>
      prev.map((inst) => ({
        ...inst,
        ms:     inst.status === "running" ? inst.ms + Math.floor(Math.random() * 3) : inst.ms,
        status: inst.status === "spawning" ? "running" : inst.status === "complete" ? "spawning" : inst.status,
      }))
    ), 900);
    return () => clearInterval(iv);
  }, []);

  return (
    <div style={{ border: "1px solid rgba(255,255,255,0.08)", borderRadius: 6, overflow: "hidden", background: "rgba(8,8,8,0.90)" }}>
      <div style={{ padding: "9px 14px", borderBottom: "1px solid rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(255,255,255,0.025)" }}>
        <span style={{ fontSize: 9, letterSpacing: ".16em", textTransform: "uppercase", color: "rgba(255,255,255,0.38)" }}>Live Instances</span>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <motion.div animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 1.6, repeat: Infinity }} style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(80,210,140,0.9)" }} />
          <span style={{ fontSize: 9, color: "rgba(255,255,255,0.30)", letterSpacing: ".06em" }}>4 active</span>
        </div>
      </div>
      {instances.map((inst, i) => (
        <div key={inst.id} style={{ padding: "9px 14px", borderBottom: i < instances.length - 1 ? "1px solid rgba(255,255,255,0.04)" : "none", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: STATUS_DOT[inst.status], flexShrink: 0, boxShadow: inst.status === "running" ? "0 0 6px rgba(80,210,140,0.6)" : "none" }} />
          <span style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", minWidth: 70 }}>{inst.id}</span>
          <span style={{ fontSize: 9, letterSpacing: ".08em", color: "rgba(255,255,255,0.35)", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", padding: "2px 6px", borderRadius: 2 }}>{inst.lang}</span>
          <span style={{ fontSize: 9, color: STATUS_COLOR[inst.status], letterSpacing: ".1em", textTransform: "uppercase", flex: 1 }}>{inst.status}</span>
          <span style={{ fontSize: 10, color: "rgba(255,255,255,0.30)", letterSpacing: ".02em" }}>{inst.ms > 0 ? `${inst.ms}ms` : "—"}</span>
        </div>
      ))}
    </div>
  );
}

export function Hero() {
  return (
    <section
      className="hero-section relative w-full"
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column", justifyContent: "center", overflow: "hidden", isolation: "isolate" }}
    >
      {/* Inner container */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          width: "100%",
          maxWidth: 1280,
          margin: "0 auto",
          padding: "0 48px",
          minHeight: "100vh",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          paddingTop: 88,
          paddingBottom: 88,
        }}
      >
        {/* Two-column grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "0 72px",
            alignItems: "start",
          }}
        >
          {/* ── Left: copy ── */}
          <div>
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.05, ease: EASE }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                fontFamily: "'Geist Mono', ui-monospace, monospace",
                fontSize: 9.5,
                letterSpacing: ".22em",
                textTransform: "uppercase",
                color: "rgba(255,255,255,0.90)",
                border: "1px solid rgba(255,255,255,0.28)",
                background: "rgba(255,255,255,0.08)",
                padding: "5px 12px",
                marginBottom: 28,
              }}
            >
              <motion.div
                animate={{ opacity: [1, 0.2, 1] }}
                transition={{ duration: 1.8, repeat: Infinity }}
                style={{ width: 5, height: 5, borderRadius: "50%", background: "rgba(80,210,140,0.9)", boxShadow: "0 0 6px rgba(80,210,140,0.6)" }}
              />
              Sandbox Infrastructure for AI Agents
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 28, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 1.0, delay: 0.12, ease: [0.165, 0.84, 0.44, 1] }}
              style={{
                fontSize: "clamp(40px, 5vw, 72px)",
                fontWeight: 500,
                letterSpacing: "-0.035em",
                lineHeight: 1.04,
                marginBottom: 22,
                fontFamily: "'Geist Mono', ui-monospace, monospace",
                color: "rgba(255,255,255,0.97)",
              }}
            >
              One API call.
              <br />
              <span style={{ color: "rgba(255,255,255,0.48)" }}>Isolated sandbox.</span>
            </motion.h1>

            {/* Body copy */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.24, ease: EASE }}
              style={{
                fontSize: 15,
                color: "rgba(255,255,255,0.62)",
                lineHeight: 1.75,
                marginBottom: 40,
                maxWidth: 380,
                fontFamily: "'Geist Mono', ui-monospace, monospace",
                letterSpacing: ".005em",
              }}
            >
              Spin up a secure execution environment in milliseconds. Run any code,
              any dependency, in full isolation — then destroy it completely.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.34 }}
              style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}
            >
              <a
                href="/sign-in"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "10px 24px",
                  background: "#fff",
                  color: "#000",
                  fontFamily: "'Geist Mono', ui-monospace, monospace",
                  fontSize: 11,
                  fontWeight: 500,
                  letterSpacing: ".08em",
                  textTransform: "uppercase",
                  textDecoration: "none",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                Start Building Free
              </a>
              <a
                href="/docs"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "10px 24px",
                  background: "transparent",
                  color: "rgba(255,255,255,0.72)",
                  fontFamily: "'Geist Mono', ui-monospace, monospace",
                  fontSize: 11,
                  fontWeight: 500,
                  letterSpacing: ".08em",
                  textTransform: "uppercase",
                  textDecoration: "none",
                  border: "1px solid rgba(255,255,255,0.22)",
                  cursor: "pointer",
                }}
              >
                View Documentation
              </a>
            </motion.div>

            {/* Feature pills */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.55 }}
              style={{ display: "flex", alignItems: "center", gap: 16, marginTop: 28, flexWrap: "wrap" }}
            >
              {FEATURES.map((item) => (
                <div key={item.text} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ fontFamily: "'Geist Mono', ui-monospace, monospace", fontSize: 11, color: "rgba(255,255,255,0.60)" }}>{item.icon}</span>
                  <span style={{ fontFamily: "'Geist Mono', ui-monospace, monospace", fontSize: 10.5, color: "rgba(255,255,255,0.58)", letterSpacing: ".05em" }}>{item.text}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* ── Right: hero video ──*/}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.4, delay: 0.28 }}
            style={{
              position: "relative",
              alignSelf: "center",
              width: "100%",
              height: 480,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              overflow: "hidden",
            }}
          >
            <video
              src="/hero.mp4"
              autoPlay
              muted
              loop
              playsInline
              className="hero-video"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center center",
                display: "block",
                WebkitMaskImage:
                  "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 4%, black 82%, transparent 100%)",
                WebkitMaskComposite: "source-in",
                maskImage:
                  "linear-gradient(to right, transparent 0%, black 10%, black 90%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 4%, black 82%, transparent 100%)",
                maskComposite: "intersect",
                transform: "translateZ(0) scale(1.02)",
                willChange: "transform",
              }}
            />
          </motion.div>
        </div>

        {/* ── Sandbox Lifecycle + Live Instances ── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 40px", alignItems: "start", marginTop: 64 }}>
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.5, ease: EASE }}>
            <div style={{ fontSize: 9, letterSpacing: ".18em", textTransform: "uppercase", color: "rgba(255,255,255,0.70)", marginBottom: 14 }}>Sandbox Lifecycle</div>
            <SandboxLifecycleDiagram />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.75, delay: 0.6, ease: EASE }}>
            <div style={{ fontSize: 9, letterSpacing: ".18em", textTransform: "uppercase", color: "rgba(255,255,255,0.70)", marginBottom: 14 }}>Live Instances</div>
            <LiveSandboxInstances />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
