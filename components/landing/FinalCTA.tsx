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
};

const footerNav = [
  { col: "Product", links: ["Features", "Pricing", "API", "Documentation", "Changelog"] },
  { col: "Company", links: ["About", "Blog", "Careers", "Contact"] },
  { col: "Resources", links: ["Community", "Support", "Status", "Partners"] },
  { col: "Legal", links: ["Privacy", "Terms", "Security"] },
];

function GlowButton({ children, primary = false }: { children: React.ReactNode; primary?: boolean }) {
  return (
    <motion.a
      href={primary ? "/sign-in" : "/docs"}
      whileHover={{ y: -2, opacity: primary ? 0.92 : 1 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 260,
        height: 50,
        padding: "0 28px",
        textDecoration: "none",
        fontFamily: MONO,
        fontSize: 11,
        fontWeight: 500,
        letterSpacing: ".14em",
        textTransform: "uppercase",
        background: primary ? "rgba(255,255,255,0.94)" : "rgba(0,0,0,0.12)",
        color: primary ? "#000" : "rgba(255,255,255,0.72)",
        border: primary ? "1px solid rgba(255,255,255,0.9)" : "1px solid rgba(255,255,255,0.13)",
        boxShadow: primary ? "0 0 32px rgba(255,255,255,0.08)" : "none",
      }}
    >
      {children}
    </motion.a>
  );
}

function CTABackground() {
  const particles = [
    [18, 16, 0.10], [29, 72, 0.16], [38, 43, 0.09], [47, 20, 0.14], [51, 54, 0.22],
    [58, 11, 0.12], [64, 38, 0.18], [70, 78, 0.10], [76, 25, 0.16], [83, 58, 0.12],
  ];

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 42% 65% at 50% 45%, rgba(255,255,255,0.055) 0%, transparent 58%), radial-gradient(ellipse 80% 80% at 50% 50%, transparent 42%, rgba(0,0,0,0.52) 100%)",
        }}
      />
      <svg
        viewBox="0 0 1000 520"
        preserveAspectRatio="xMidYMid slice"
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: 0.45 }}
      >
        <g fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="1">
          {[78, 136, 205, 292].map((r) => (
            <circle key={`ring-${r}`} cx="500" cy="250" r={r} strokeDasharray={`${r % 2 ? 4 : 8} ${r / 7}`} />
          ))}
          <line x1="500" y1="0" x2="500" y2="520" opacity="0.22" />
          <line x1="250" y1="0" x2="750" y2="520" opacity="0.14" />
          <line x1="750" y1="0" x2="250" y2="520" opacity="0.14" />
          <line x1="0" y1="250" x2="1000" y2="250" opacity="0.10" />
        </g>
        <g fill="rgba(255,255,255,0.9)">
          <circle cx="500" cy="250" r="3" opacity="0.32" />
          <circle cx="500" cy="250" r="12" fill="none" stroke="rgba(255,255,255,0.12)" />
          <circle cx="500" cy="250" r="28" fill="none" stroke="rgba(255,255,255,0.06)" />
        </g>
      </svg>
      {particles.map(([x, y, opacity], i) => (
        <motion.span
          key={`cta-particle-${i}`}
          animate={{ opacity: [opacity, opacity * 2.4, opacity], y: [0, -5, 0] }}
          transition={{ duration: 4 + i * 0.2, repeat: Infinity, ease: "easeInOut" }}
          style={{
            position: "absolute",
            left: `${x}%`,
            top: `${y}%`,
            width: 3,
            height: 3,
            borderRadius: "50%",
            background: "rgba(255,255,255,0.8)",
            boxShadow: "0 0 10px rgba(255,255,255,0.45)",
          }}
        />
      ))}
    </div>
  );
}

export function FinalCTA() {
  return (
    <section
      style={{
        minHeight: 610,
        padding: "96px 48px",
        textAlign: "center",
        position: "relative",
        zIndex: 1,
        borderTop: `1px solid ${C.border}`,
        overflow: "hidden",
        background: C.bg,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <CTABackground />
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        style={{ position: "relative", zIndex: 2, maxWidth: 760 }}
      >
        <div
          style={{
            fontFamily: MONO,
            fontSize: 9.5,
            letterSpacing: ".22em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.55)",
            marginBottom: 28,
          }}
        >
          Get started
        </div>
        <h2
          style={{
            fontSize: "clamp(42px, 6vw, 80px)",
            fontWeight: 400,
            letterSpacing: "-0.035em",
            lineHeight: 1.12,
            margin: "0 0 30px",
            fontFamily: MONO,
            color: "rgba(255,255,255,0.96)",
            textShadow: "0 2px 32px rgba(0,0,0,0.55), 0 1px 4px rgba(0,0,0,0.4)",
          }}
        >
          Ready to build
          <br />
          with sandboxes?
        </h2>
        <p
          style={{
            fontSize: 14,
            color: C.muted,
            maxWidth: 460,
            margin: "0 auto 58px",
            lineHeight: 1.8,
            fontFamily: MONO,
            textShadow: "0 1px 12px rgba(0,0,0,0.5)",
          }}
        >
          No credit card. First sandbox in 60 seconds.
          <br />
          Scale to millions with zero config.
        </p>
        <div style={{ display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
          <GlowButton primary>Start Building Free</GlowButton>
          <GlowButton>View Documentation</GlowButton>
        </div>
      </motion.div>
    </section>
  );
}

function SocialIcon({ href = "#", label, children }: { href?: string; label: string; children: React.ReactNode }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.a
      href={href}
      aria-label={label}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      whileHover={{ y: -3, scale: 1.06 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 42,
        height: 42,
        border: `1px solid ${hovered ? "rgba(255,255,255,0.20)" : "rgba(255,255,255,0.08)"}`,
        background: hovered ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.05)",
        textDecoration: "none",
        transition: "border-color 0.35s, background 0.35s, box-shadow 0.35s",
        boxShadow: hovered ? "0 0 14px rgba(255,255,255,0.09), 0 4px 18px rgba(0,0,0,0.45)" : "none",
      }}
    >
      {children}
    </motion.a>
  );
}

function FooterLink({ children }: { children: React.ReactNode }) {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.a
      href="#"
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{
        display: "inline-block",
        fontSize: 13,
        color: hovered ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.48)",
        textDecoration: "none",
        fontFamily: MONO,
        letterSpacing: ".04em",
        lineHeight: 1,
        paddingBottom: 1,
        position: "relative",
        transition: "color 0.32s cubic-bezier(0.165,0.84,0.44,1)",
      }}
    >
      {children}
      <motion.span
        animate={{ scaleX: hovered ? 1 : 0, opacity: hovered ? 1 : 0.4 }}
        transition={{ duration: 0.42, ease: [0.165, 0.84, 0.44, 1] }}
        style={{
          position: "absolute",
          bottom: -3,
          left: 0,
          right: 0,
          height: 1,
          background: "rgba(255,255,255,0.30)",
          transformOrigin: "left",
        }}
      />
    </motion.a>
  );
}

function FooterGrain() {
  return (
    <svg
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", opacity: 0.018, zIndex: 0 }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <filter id="footer-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="4" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#footer-grain)" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="rgba(255,255,255,0.65)">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="rgba(255,255,255,0.65)">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.742l7.73-8.835L1.254 2.25H8.08l4.253 5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="rgba(255,255,255,0.65)">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer
      style={{
        position: "relative",
        zIndex: 1,
        overflow: "hidden",
        borderTop: `1px solid ${C.border}`,
        background: C.bg1,
        boxShadow: "0 -1px 0 rgba(255,255,255,0.06)",
      }}
    >
      <FooterGrain />
      <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: 800, height: 1, boxShadow: "0 0 80px 1px rgba(255,255,255,0.045)", pointerEvents: "none" }} />
      <div
        style={{
          position: "relative",
          zIndex: 1,
          padding: "80px 48px 68px",
          display: "grid",
          gridTemplateColumns: "1fr auto",
          gap: "48px 110px",
          maxWidth: 1280,
          margin: "0 auto",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 280 }}>
          <a href="#" style={{ display: "inline-flex", alignItems: "center", gap: 8, textDecoration: "none", opacity: 0.9 }}>
            <span style={{ color: "rgba(255,255,255,0.88)", fontFamily: MONO, fontSize: 18, fontWeight: 700, letterSpacing: "-0.04em" }}>R</span>
            <span style={{ color: "rgba(255,255,255,0.82)", fontFamily: MONO, fontSize: 12, fontWeight: 600 }}>Renderops</span>
          </a>
          <p style={{ fontSize: 13, lineHeight: 1.72, color: C.muted, fontFamily: MONO, letterSpacing: ".025em", maxWidth: 250, margin: 0 }}>
            Isolated sandbox infrastructure
            <br />
            for AI agents.
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 12 }}>
            <SocialIcon label="GitHub"><GitHubIcon /></SocialIcon>
            <SocialIcon label="Twitter / X"><XIcon /></SocialIcon>
            <SocialIcon label="LinkedIn"><LinkedInIcon /></SocialIcon>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "0 78px" }}>
          {footerNav.map(({ col, links }) => (
            <div key={col}>
              <div
                style={{
                  fontSize: 10.5,
                  fontWeight: 500,
                  color: "rgba(255,255,255,0.65)",
                  letterSpacing: ".13em",
                  textTransform: "uppercase",
                  fontFamily: MONO,
                  marginBottom: 26,
                }}
              >
                {col}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                {links.map((link) => (
                  <FooterLink key={`${col}-${link}`}>{link}</FooterLink>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          position: "relative",
          zIndex: 1,
          borderTop: "1px solid rgba(255,255,255,0.055)",
          padding: "26px 48px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          maxWidth: 1280,
          margin: "0 auto",
        }}
      >
        <div style={{ fontSize: 11, color: C.subtle, fontFamily: MONO, letterSpacing: ".04em" }}>
          &copy; 2026 Sandbox, Inc. All rights reserved.
        </div>
        <div style={{ display: "flex", gap: 28 }}>
          <FooterLink>Privacy Policy</FooterLink>
          <FooterLink>Terms of Service</FooterLink>
        </div>
      </div>
    </footer>
  );
}
