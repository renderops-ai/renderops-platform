"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";

const MONO = "'Geist Mono', ui-monospace, monospace";
const BORDER = "rgba(255,255,255,0.18)";

const STATS = [
  { val: 10,  pre: "",  suf: "M+", label: "Executions" },
  { val: 99,  pre: "",  suf: ".9%", label: "Uptime SLA" },
  { val: 80,  pre: "<", suf: "ms", label: "Median Latency" },
  { val: 127, pre: "",  suf: "", label: "Countries" },
];

function CountUp({ to, prefix = "", suffix = "" }: { to: number; prefix?: string; suffix?: string }) {
  const [val, setVal] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    const dur = 2800;
    const tick = (ts: number) => {
      const p = Math.min((ts - start) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3);
      setVal(Math.floor(e * to));
      if (p < 1) requestAnimationFrame(tick);
      else setVal(to);
    };
    requestAnimationFrame(tick);
  }, [inView, to]);

  return <span ref={ref}>{prefix}{val.toLocaleString()}{suffix}</span>;
}

export function Metrics() {
  return (
    <section style={{ padding: "96px 48px", textAlign: "center", position: "relative", zIndex: 1, background: "#0A0A0A", borderTop: `1px solid ${BORDER}`, borderBottom: `1px solid ${BORDER}` }}>
      <div style={{ maxWidth: 880, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 0 }}>
        {STATS.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: i * 0.07, ease: [0.16, 1, 0.3, 1] }}
            style={{ padding: "48px 24px", borderRight: i < STATS.length - 1 ? `1px solid ${BORDER}` : "none", display: "flex", flexDirection: "column", alignItems: "center" }}
          >
            <motion.div
              animate={{ opacity: [0.80, 1, 0.80] }}
              transition={{ duration: 4.2, delay: i * 0.55, repeat: Infinity }}
              style={{ fontSize: "clamp(30px, 4.2vw, 50px)", fontWeight: 500, letterSpacing: "-.03em", marginBottom: 12, fontFamily: MONO, lineHeight: 1, color: "#FFFFFF" }}
            >
              <CountUp to={s.val} prefix={s.pre} suffix={s.suf} />
            </motion.div>
            <div style={{ fontSize: 10.5, color: "rgba(255,255,255,0.50)", letterSpacing: ".12em", textTransform: "uppercase", fontFamily: MONO }}>
              {s.label}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
