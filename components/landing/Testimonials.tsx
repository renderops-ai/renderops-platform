"use client";

import { useState } from "react";
import { motion } from "framer-motion";

const MONO = "'Geist Mono', ui-monospace, monospace";

const C = {
  bg: "#030303",
  bg1: "#020202",
  border: "rgba(255,255,255,0.08)",
  muted: "rgba(255,255,255,0.56)",
  subtle: "rgba(255,255,255,0.28)",
  surface: "rgba(255,255,255,0.028)",
  surfaceHover: "rgba(255,255,255,0.055)",
  shadow: "0 18px 60px rgba(0,0,0,0.35)",
  shadowHover: "0 28px 90px rgba(0,0,0,0.55)",
};

const testimonials = [
  {
    name: "Ana Torres",
    role: "ML Engineer - DeepMind",
    text: "The isolation model is exactly what we needed for RL training. Zero cold-starts at scale.",
  },
  {
    name: "Kai Nakamura",
    role: "CTO - Inference Labs",
    text: "Replaced our entire agent infra in a weekend. The API surface is beautifully minimal.",
  },
  {
    name: "Priya Mehta",
    role: "Research Engineer - Cohere",
    text: "99.9% uptime, sub-80ms latency. The metrics are real, not aspirational.",
  },
  {
    name: "James Osei",
    role: "Founder - AgentOS",
    text: "Programmatic control over every layer changes how we think about agent architecture.",
  },
  {
    name: "Laura Chen",
    role: "Platform - Scale AI",
    text: "10M+ executions. Not a single infrastructure incident. Remarkable engineering.",
  },
  {
    name: "Marco Russo",
    role: "VP Eng - Imbue",
    text: "Best DX we've seen from any infra product. Onboarded our entire team in an afternoon.",
  },
];

function StarIcon({ glowing }: { glowing: boolean }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        display: "block",
        flexShrink: 0,
        filter: glowing ? "drop-shadow(0 0 4px rgba(255,255,255,0.75))" : "none",
        transition: "filter 0.35s cubic-bezier(0.16,1,0.3,1)",
      }}
    >
      <polygon
        points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26"
        fill="rgba(255,255,255,0.94)"
      />
    </svg>
  );
}

function Grain() {
  return (
    <svg
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        opacity: 0.022,
        zIndex: 0,
      }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <filter id="testimonial-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.72" numOctaves="4" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#testimonial-grain)" />
    </svg>
  );
}

function TestimonialCard({ name, role, text }: { name: string; role: string; text: string }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.figure
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      animate={{
        borderColor: hovered ? "rgba(255,255,255,0.22)" : C.border,
        y: hovered ? -5 : 0,
        backgroundColor: hovered ? C.surfaceHover : C.surface,
      }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      style={{
        flexShrink: 0,
        width: 320,
        border: `1px solid ${C.border}`,
        padding: "28px 26px 26px",
        background: C.surface,
        cursor: "default",
        position: "relative",
        overflow: "hidden",
        boxShadow: hovered ? C.shadowHover : C.shadow,
        margin: 0,
      }}
    >
      <motion.div
        animate={{ opacity: hovered ? 1 : 0 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(255,255,255,0.035) 0%, transparent 70%)",
        }}
      />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 5, marginBottom: 20 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <StarIcon key={`star-${i}`} glowing={hovered} />
        ))}
      </div>
      <blockquote
        style={{
          fontSize: 12.5,
          color: hovered ? "rgba(255,255,255,0.80)" : C.muted,
          lineHeight: 1.78,
          margin: "0 0 22px",
          fontFamily: MONO,
          transition: "color 0.7s cubic-bezier(0.22,1,0.36,1)",
        }}
      >
        "{text}"
      </blockquote>
      <div style={{ width: 28, height: 1, background: "rgba(255,255,255,0.12)", marginBottom: 14 }} />
      <figcaption>
        <div
          style={{
            fontSize: 12,
            fontWeight: 500,
            fontFamily: MONO,
            color: hovered ? "rgba(255,255,255,0.98)" : "rgba(255,255,255,0.88)",
            letterSpacing: ".01em",
            transition: "color 0.7s cubic-bezier(0.22,1,0.36,1)",
          }}
        >
          {name}
        </div>
        <div
          style={{
            fontSize: 10.5,
            color: hovered ? "rgba(255,255,255,0.52)" : C.subtle,
            marginTop: 4,
            fontFamily: MONO,
            letterSpacing: ".03em",
            transition: "color 0.7s cubic-bezier(0.22,1,0.36,1)",
          }}
        >
          {role}
        </div>
      </figcaption>
    </motion.figure>
  );
}

export function Testimonials() {
  const [paused, setPaused] = useState(false);
  const doubled = [...testimonials, ...testimonials];

  return (
    <section
      style={{
        padding: "96px 0",
        textAlign: "center",
        position: "relative",
        zIndex: 1,
        borderTop: `1px solid ${C.border}`,
        overflow: "hidden",
        background: C.bg1,
      }}
    >
      <Grain />
      <div
        style={{
          position: "absolute",
          top: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: 600,
          height: 300,
          background: "radial-gradient(ellipse 80% 100% at 50% 0%, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.012) 40%, transparent 100%)",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />
      <div style={{ position: "relative", zIndex: 1 }}>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          style={{
            fontFamily: MONO,
            fontSize: 9.5,
            letterSpacing: ".18em",
            textTransform: "uppercase",
            color: C.subtle,
            marginBottom: 18,
            padding: "0 24px",
          }}
        >
          Testimonials
        </motion.div>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.75, delay: 0.07, ease: [0.22, 1, 0.36, 1] }}
          style={{
            fontSize: "clamp(26px,3.8vw,48px)",
            fontWeight: 400,
            letterSpacing: "-0.02em",
            margin: "0 0 48px",
            padding: "0 24px",
            fontFamily: MONO,
            lineHeight: 1.18,
            color: "rgba(255,255,255,0.92)",
          }}
        >
          Trusted by engineering
          <br />
          <span style={{ color: "#FFFFFF" }}>teams worldwide</span>
        </motion.h2>

        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          style={{ overflow: "hidden", position: "relative", zIndex: 1 }}
        >
          <motion.div
            animate={paused ? undefined : { x: [0, "-50%"] }}
            transition={{ duration: 65, ease: "linear", repeat: Infinity }}
            style={{ display: "flex", gap: 20, width: "max-content", padding: "16px 0" }}
          >
            {doubled.map((tm, i) => (
              <TestimonialCard key={`${tm.name}-${i}`} {...tm} />
            ))}
          </motion.div>
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: 120,
              height: "100%",
              background: `linear-gradient(to right, ${C.bg} 30%, transparent)`,
              pointerEvents: "none",
              zIndex: 2,
            }}
          />
          <div
            style={{
              position: "absolute",
              top: 0,
              right: 0,
              width: 120,
              height: "100%",
              background: `linear-gradient(to left, ${C.bg} 30%, transparent)`,
              pointerEvents: "none",
              zIndex: 2,
            }}
          />
        </div>
      </div>
    </section>
  );
}
