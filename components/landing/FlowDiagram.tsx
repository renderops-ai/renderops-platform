"use client";

import { motion } from "framer-motion";

// Left inputs converge → node → right outputs diverge
const leftPaths = [
  { id: "ll", d: "M 90 48 C 175 48, 248 88, 290 95",   label: "Faster",  y: 48  },
  { id: "lc", d: "M 90 95 C 175 95, 248 95, 290 95",   label: "Secure",  y: 95  },
  { id: "lr", d: "M 90 142 C 175 142, 248 102, 290 95", label: "Cheaper", y: 142 },
];

const rightPaths = [
  { id: "rl", d: "M 470 95 C 512 95, 578 48, 670 48",   label: "AI Agents",   y: 48  },
  { id: "rc", d: "M 470 95 C 542 95, 590 95, 670 95",   label: "RL",          y: 95  },
  { id: "rr", d: "M 470 95 C 512 95, 578 142, 670 142", label: "Code Agents", y: 142 },
];

const allPaths = [...leftPaths, ...rightPaths];

export function FlowDiagram() {
  return (
    <div className="hidden sm:block w-full max-w-3xl">
      <svg viewBox="0 0 760 190" className="w-full" style={{ overflow: "visible" }}>
        <defs>
          <filter id="particle-glow" x="-150%" y="-150%" width="400%" height="400%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          {allPaths.map(({ id, d }) => (
            <path key={id} id={`p-${id}`} d={d} />
          ))}
        </defs>

        {/* Base paths — dark wire */}
        {allPaths.map(({ id, d }) => (
          <path key={id} d={d} stroke="#27272a" strokeWidth={1.5} fill="none" />
        ))}

        {/* Draw-in: left paths converge into node */}
        {leftPaths.map(({ id, d }, i) => (
          <motion.path
            key={id}
            d={d}
            stroke="#22d3ee"
            strokeWidth={1.5}
            fill="none"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: [1, 1, 0] }}
            transition={{
              pathLength: { duration: 0.65, ease: [0.65, 0, 0.35, 1], delay: 0.5 + i * 0.1 },
              opacity:    { duration: 0.55, times: [0, 0.6, 1],        delay: 0.85 + i * 0.1 },
            }}
          />
        ))}

        {/* Draw-in: right paths diverge from node */}
        {rightPaths.map(({ id, d }, i) => (
          <motion.path
            key={id}
            d={d}
            stroke="#22d3ee"
            strokeWidth={1.5}
            fill="none"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={{ pathLength: 1, opacity: [1, 1, 0] }}
            transition={{
              pathLength: { duration: 0.65, ease: [0.65, 0, 0.35, 1], delay: 1.2 + i * 0.1 },
              opacity:    { duration: 0.55, times: [0, 0.6, 1],        delay: 1.55 + i * 0.1 },
            }}
          />
        ))}

        {/* Central node */}
        <motion.g
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 1.0 }}
        >
          <rect
            x={290} y={73} width={180} height={44} rx={8}
            fill="#18181b"
            stroke="rgba(34,211,238,0.4)"
            strokeWidth={1}
            style={{ filter: "drop-shadow(0 0 8px rgba(34,211,238,0.12))" }}
          />
          <text
            x={380} y={95}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="#fafafa"
            fontSize={12}
            fontWeight={500}
            letterSpacing="0.1em"
            style={{ fontFamily: "var(--font-jetbrains-mono), monospace" }}
          >
            AI SANDBOX
          </text>
        </motion.g>

        {/* Left labels — cyan (inputs / value props) */}
        {leftPaths.map(({ id, label, y }, i) => (
          <motion.g
            key={id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.3 + i * 0.08 }}
          >
            <text
              x={75} y={y}
              textAnchor="end"
              dominantBaseline="middle"
              fill="#22d3ee"
              fontSize={14}
              fontWeight={500}
              style={{ fontFamily: "var(--font-inter), sans-serif" }}
            >
              {label}
            </text>
          </motion.g>
        ))}

        {/* Right labels — secondary (outputs / use cases) */}
        {rightPaths.map(({ id, label, y }, i) => (
          <motion.g
            key={id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 1.7 + i * 0.1 }}
          >
            <text
              x={685} y={y}
              textAnchor="start"
              dominantBaseline="middle"
              fill="#a1a1aa"
              fontSize={14}
              fontWeight={500}
              style={{ fontFamily: "var(--font-inter), sans-serif" }}
            >
              {label}
            </text>
          </motion.g>
        ))}

        {/* Ambient particles — flow left→node→right */}
        {allPaths.map(({ id }, i) => (
          <circle key={id} r={2} fill="#22d3ee" filter="url(#particle-glow)" opacity={0.85}>
            <animateMotion
              dur={`${2.0 + i * 0.28}s`}
              repeatCount="indefinite"
              begin={`${2.0 + i * 0.42}s`}
            >
              {/* @ts-ignore */}
              <mpath href={`#p-${id}`} />
            </animateMotion>
          </circle>
        ))}
      </svg>
    </div>
  );
}
