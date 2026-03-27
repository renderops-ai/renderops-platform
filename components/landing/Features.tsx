"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── Icons ────────────────────────────────────────────────────────────────────

function IconProcess() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.347a1.125 1.125 0 0 1 0 1.972l-11.54 6.347a1.125 1.125 0 0 1-1.667-.986V5.653Z" />
    </svg>
  );
}

function IconFiles() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 2.625c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
    </svg>
  );
}

function IconGit() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
    </svg>
  );
}

function IconLSP() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M14.25 9.75 16.5 12l-2.25 2.25m-4.5 0L7.5 12l2.25-2.25M6 20.25h12A2.25 2.25 0 0 0 20.25 18V6A2.25 2.25 0 0 0 18 3.75H6A2.25 2.25 0 0 0 3.75 6v12A2.25 2.25 0 0 0 6 20.25Z" />
    </svg>
  );
}

// ─── Syntax tokens ────────────────────────────────────────────────────────────

const K  = ({ c }: { c: string }) => <span style={{ color: "#c792ea" }}>{c}</span>;
const S  = ({ c }: { c: string }) => <span style={{ color: "#c3e88d" }}>{c}</span>;
const Cm = ({ c }: { c: string }) => <span style={{ color: "#4a5568" }}>{c}</span>;
const Cl = ({ c }: { c: string }) => <span style={{ color: "#ffcb6b" }}>{c}</span>;
const Fn = ({ c }: { c: string }) => <span style={{ color: "#82aaff" }}>{c}</span>;
const Pu = ({ c }: { c: string }) => <span style={{ color: "#89ddff" }}>{c}</span>;
const Nm = ({ c }: { c: string }) => <span style={{ color: "#f78c6c" }}>{c}</span>;
const T  = ({ c }: { c: string }) => <span style={{ color: "#eeffff" }}>{c}</span>;

function L({ children }: { children: React.ReactNode }) {
  return <div className="leading-7">{children}</div>;
}

// ─── Code blocks ──────────────────────────────────────────────────────────────

const CODE_EXECUTE = (
  <div className="font-mono text-sm">
    <L><K c="from" /><T c=" renderops " /><K c="import" /><T c=" " /><Cl c="Sandbox" /></L>
    <L>&nbsp;</L>
    <L><T c="sb " /><Pu c="=" /><T c=" " /><Cl c="Sandbox" /><Pu c="()" /></L>
    <L>&nbsp;</L>
    <L><Cm c="# One-shot execution in an isolated Firecracker VM" /></L>
    <L><T c="result " /><Pu c="=" /><T c=" sb." /><Fn c="run" /><Pu c="(" /><S c={"\"print('hello from a microVM')\""} /><Pu c=")" /></L>
    <L><K c="print" /><Pu c="(" /><T c="result.stdout" /><Pu c=")" /><T c="    " /><Cm c="# hello from a microVM" /></L>
    <L><K c="print" /><Pu c="(" /><T c="result.exec_ms" /><Pu c=")" /><T c="   " /><Cm c="# 38" /></L>
    <L>&nbsp;</L>
    <L><Cm c="# Stream output in real-time" /></L>
    <L><K c="for" /><T c=" chunk " /><K c="in" /><T c=" sb." /><Fn c="stream" /><Pu c="(" /><S c='"python train.py"' /><Pu c="):" /></L>
    <L><T c="    " /><K c="print" /><Pu c="(" /><T c="chunk.stdout" /><Pu c=", " /><T c="end" /><Pu c="=" /><S c='""' /><Pu c=")" /></L>
  </div>
);

const CODE_FILES = (
  <div className="font-mono text-sm">
    <L><K c="from" /><T c=" renderops " /><K c="import" /><T c=" " /><Cl c="Sandbox" /></L>
    <L>&nbsp;</L>
    <L><T c="sb " /><Pu c="=" /><T c=" " /><Cl c="Sandbox" /><Pu c="()" /></L>
    <L>&nbsp;</L>
    <L><Cm c="# Write a file into the sandbox" /></L>
    <L><T c="sb.files." /><Fn c="write" /><Pu c="(" /><S c='"/workspace/data.csv"' /><Pu c=", " /><T c="content" /><Pu c=")" /></L>
    <L>&nbsp;</L>
    <L><Cm c="# Read output back" /></L>
    <L><T c="data " /><Pu c="=" /><T c=" sb.files." /><Fn c="read" /><Pu c="(" /><S c='"/workspace/output.txt"' /><Pu c=")" /></L>
    <L>&nbsp;</L>
    <L><Cm c="# List directory contents" /></L>
    <L><T c="entries " /><Pu c="=" /><T c=" sb.files." /><Fn c="list" /><Pu c="(" /><S c='"/workspace"' /><Pu c=")" /></L>
    <L><K c="for" /><T c=" entry " /><K c="in" /><T c=" entries:" /></L>
    <L><T c="    " /><K c="print" /><Pu c="(" /><T c="entry.name" /><Pu c=", " /><T c="entry.size" /><Pu c=")" /></L>
  </div>
);

const CODE_GIT = (
  <div className="font-mono text-sm">
    <L><K c="from" /><T c=" renderops " /><K c="import" /><T c=" " /><Cl c="Sandbox" /></L>
    <L>&nbsp;</L>
    <L><T c="sb " /><Pu c="=" /><T c=" " /><Cl c="Sandbox" /><Pu c="()" /></L>
    <L>&nbsp;</L>
    <L><Cm c="# Clone a repository into the sandbox" /></L>
    <L><T c="sb.git." /><Fn c="clone" /><Pu c="(" /></L>
    <L><T c="    " /><S c='"https://github.com/acme/app"' /><Pu c="," /></L>
    <L><T c="    " /><S c='"/workspace/app"' /><Pu c="," /></L>
    <L><T c="    branch" /><Pu c="=" /><S c='"main"' /></L>
    <L><Pu c=")" /></L>
    <L>&nbsp;</L>
    <L><Cm c="# Pull latest changes" /></L>
    <L><T c="sb.git." /><Fn c="pull" /><Pu c="(" /><S c='"/workspace/app"' /><Pu c=")" /></L>
    <L>&nbsp;</L>
    <L><Cm c="# Commit with secure credential handling" /></L>
    <L><T c="sb.git." /><Fn c="commit" /><Pu c="(" /></L>
    <L><T c="    path" /><Pu c="=" /><S c='"/workspace/app"' /><Pu c="," /></L>
    <L><T c="    message" /><Pu c="=" /><S c='"feat: add new model"' /></L>
    <L><Pu c=")" /></L>
  </div>
);

const CODE_LSP = (
  <div className="font-mono text-sm">
    <L><K c="from" /><T c=" renderops " /><K c="import" /><T c=" " /><Cl c="Sandbox" /></L>
    <L>&nbsp;</L>
    <L><T c="sb " /><Pu c="=" /><T c=" " /><Cl c="Sandbox" /><Pu c="()" /></L>
    <L>&nbsp;</L>
    <L><Cm c="# Start a language server inside the VM" /></L>
    <L><T c="lsp " /><Pu c="=" /><T c=" sb.lsp." /><Fn c="start" /><Pu c="(" /><S c='"python"' /><Pu c=", " /><S c='"/workspace"' /><Pu c=")" /></L>
    <L>&nbsp;</L>
    <L><Cm c="# Get completions at a cursor position" /></L>
    <L><T c="completions " /><Pu c="=" /><T c=" lsp." /><Fn c="completions" /><Pu c="(" /></L>
    <L><T c="    file" /><Pu c="=" /><S c='"/workspace/main.py"' /><Pu c="," /></L>
    <L><T c="    line" /><Pu c="=" /><Nm c="12" /><Pu c="," /><T c=" character" /><Pu c="=" /><Nm c="8" /></L>
    <L><Pu c=")" /></L>
    <L>&nbsp;</L>
    <L><Cm c="# Get real-time diagnostics" /></L>
    <L><T c="errors " /><Pu c="=" /><T c=" lsp." /><Fn c="diagnostics" /><Pu c="(" /><S c='"/workspace/main.py"' /><Pu c=")" /></L>
  </div>
);

const OUTPUT: Record<string, React.ReactNode> = {
  execute: (
    <>
      <div><span className="text-zinc-600">stdout    </span><span className="text-zinc-200">hello from a microVM</span></div>
      <div><span className="text-zinc-600">exec_ms   </span><span style={{ color: "#f78c6c" }}>38</span></div>
      <div><span className="text-zinc-600">exit_code </span><span style={{ color: "#c3e88d" }}>0</span></div>
    </>
  ),
  files: (
    <>
      <div><span className="text-zinc-600">write     </span><span style={{ color: "#c3e88d" }}>ok</span></div>
      <div><span className="text-zinc-600">entries   </span><span className="text-zinc-200">data.csv  output.txt  model.pkl</span></div>
    </>
  ),
  git: (
    <>
      <div><span className="text-zinc-600">cloned    </span><span className="text-zinc-200">/workspace/app</span></div>
      <div><span className="text-zinc-600">branch    </span><span style={{ color: "#c3e88d" }}>main</span></div>
      <div><span className="text-zinc-600">commit    </span><span style={{ color: "#82aaff" }}>a3f9c12</span></div>
    </>
  ),
  lsp: (
    <>
      <div><span className="text-zinc-600">server    </span><span style={{ color: "#c3e88d" }}>running (python)</span></div>
      <div><span className="text-zinc-600">completions </span><span className="text-zinc-200">14 items</span></div>
      <div><span className="text-zinc-600">errors    </span><span style={{ color: "#f78c6c" }}>0</span></div>
    </>
  ),
};

const apiFeatures = [
  { id: "execute", icon: <IconProcess />, title: "Process Execution",       description: "Execute code and commands in isolated envs with real-time output streaming.", code: CODE_EXECUTE, filename: "execute.py" },
  { id: "files",   icon: <IconFiles />,   title: "File System Operations",  description: "Manage sandboxes with full CRUD operations and granular permission controls.", code: CODE_FILES,   filename: "filesystem.py" },
  { id: "git",     icon: <IconGit />,     title: "Git Integration",         description: "Native Git operations and secure credential handling.",                          code: CODE_GIT,     filename: "git_ops.py" },
  { id: "lsp",     icon: <IconLSP />,     title: "Builtin LSP Support",     description: "Language server features with multi-language completion and real-time analysis.", code: CODE_LSP,    filename: "lsp.py" },
];

// ─── Card visuals (6-card grid) ───────────────────────────────────────────────

function IsolationVisual() {
  return (
    <div className="relative flex items-center justify-center w-full h-full">
      {[40, 26, 14].map((inset, i) => (
        <div
          key={i}
          className="absolute rounded-lg border border-dashed border-zinc-600 transition-transform duration-300 group-hover:scale-105"
          style={{ inset, opacity: 0.25 + i * 0.3, transitionDelay: `${i * 50}ms` }}
        />
      ))}
      <svg viewBox="0 0 24 24" className="relative z-10 h-8 w-8 text-accent" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" />
      </svg>
    </div>
  );
}

function SpeedometerVisual() {
  const r = 52, cx = 80, cy = 84;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const startAngle = 215, endAngle = 325, accentEnd = startAngle + 24;
  const pt = (angle: number, radius = r) => ({ x: cx + radius * Math.cos(toRad(angle)), y: cy + radius * Math.sin(toRad(angle)) });
  const arcPath = (a1: number, a2: number) => { const s = pt(a1), e = pt(a2); return `M ${s.x} ${s.y} A ${r} ${r} 0 0 1 ${e.x} ${e.y}`; };
  const needleTip = pt(accentEnd), needleBase = pt(accentEnd, r - 12);
  return (
    <div className="relative flex items-center justify-center w-full h-full">
      <svg viewBox="0 0 160 130" className="w-40 h-32">
        <path d={arcPath(startAngle, endAngle)} fill="none" stroke="#3f3f46" strokeWidth="4" strokeLinecap="round" />
        <motion.path d={arcPath(startAngle, accentEnd)} fill="none" stroke="#22d3ee" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0, opacity: 0 }} whileInView={{ pathLength: 1, opacity: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }} />
        <motion.line x1={needleBase.x} y1={needleBase.y} x2={needleTip.x} y2={needleTip.y} stroke="#22d3ee" strokeWidth="2" strokeLinecap="round" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ delay: 0.6, duration: 0.3 }} />
        <motion.text x={cx} y={cy + 26} textAnchor="middle" fill="#22d3ee" fontSize="13" fontFamily="monospace" fontWeight="600" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ delay: 0.5, duration: 0.4 }}>82ms avg</motion.text>
      </svg>
    </div>
  );
}

function RuntimeVisual() {
  const langs = ["py", "node", "bash", "go"];
  return (
    <div className="flex flex-col items-center justify-center gap-5 w-full h-full">
      <div className="flex items-center gap-3">
        {langs.map((lang, i) => (
          <motion.div key={lang} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ delay: i * 0.1, duration: 0.3 }} className="flex items-center justify-center w-10 h-10 rounded-md border border-zinc-700 bg-elevated font-mono text-[11px] font-bold uppercase tracking-wide text-tertiary transition-colors duration-150 group-hover:border-zinc-500 group-hover:text-primary">
            {lang}
          </motion.div>
        ))}
      </div>
      <motion.span className="font-mono text-[11px] text-zinc-600" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ delay: 0.4, duration: 0.4 }}>
        $ renderops run --runtime python3
      </motion.span>
    </div>
  );
}

function SessionVisual() {
  const steps = [
    { code: 'session.run("x = 42")',   out: null },
    { code: 'session.run("print(x)")', out: "→ 42" },
  ];
  return (
    <div className="flex flex-col items-center justify-center gap-3 w-full h-full px-6">
      {steps.map((step, i) => (
        <motion.div key={i} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ delay: i * 0.2, duration: 0.35 }} className="w-full">
          <div className="flex items-center justify-between rounded-md border border-zinc-800 bg-elevated px-3 py-2">
            <span className="font-mono text-[11px] text-secondary">{step.code}</span>
            {step.out && (
              <motion.span className="font-mono text-[11px] text-accent ml-3 shrink-0" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.5 }} transition={{ delay: 0.5, duration: 0.3 }}>
                {step.out}
              </motion.span>
            )}
          </div>
          {i < steps.length - 1 && <div className="flex justify-center my-1"><div className="w-px h-3 bg-zinc-700" /></div>}
        </motion.div>
      ))}
      <motion.span className="font-mono text-[10px] text-zinc-600 mt-1" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.5 }} transition={{ delay: 0.7, duration: 0.3 }}>
        variables persist across calls
      </motion.span>
    </div>
  );
}

function MetricsVisual() {
  const rows = [
    { label: "P50", value: "82ms",  pct: 40 },
    { label: "P95", value: "150ms", pct: 70 },
    { label: "P99", value: "200ms", pct: 90 },
  ];
  return (
    <div className="flex flex-col justify-center gap-3 w-full h-full px-6">
      {rows.map((row, i) => (
        <motion.div key={row.label} className="flex items-center gap-3" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.5 }} transition={{ delay: i * 0.15, duration: 0.3 }}>
          <span className="font-mono text-[11px] text-tertiary w-6 shrink-0">{row.label}</span>
          <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
            <motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }} whileInView={{ width: `${row.pct}%` }} viewport={{ once: true, amount: 0.5 }} transition={{ delay: i * 0.15 + 0.2, duration: 0.5, ease: "easeOut" }} />
          </div>
          <span className="font-mono text-[11px] text-accent w-12 text-right shrink-0">{row.value}</span>
        </motion.div>
      ))}
      <motion.div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-800" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.5 }} transition={{ delay: 0.6, duration: 0.3 }}>
        <span className="font-mono text-[10px] text-tertiary">success rate</span>
        <span className="font-mono text-[10px] text-success">99.2%</span>
      </motion.div>
    </div>
  );
}

function PoolVisual() {
  const vms = [0, 1, 2];
  return (
    <div className="flex flex-col items-center justify-center gap-4 w-full h-full">
      <div className="flex items-center gap-3">
        {vms.map((i) => (
          <motion.div key={i} className="flex flex-col items-center gap-1.5" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.5 }} transition={{ delay: i * 0.15, duration: 0.35 }}>
            <div className="w-10 h-10 rounded-md border border-zinc-700 bg-elevated flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 text-accent" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5.25 14.25h13.5m-13.5 0a3 3 0 0 1-3-3m3 3a3 3 0 0 0 3 3h7.5a3 3 0 0 0 3-3m-13.5 0V11.25a3 3 0 0 1 3-3h7.5a3 3 0 0 1 3 3v3m-16.5-3h19.5" />
              </svg>
            </div>
            <motion.div className="w-1.5 h-1.5 rounded-full bg-success" animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.4 }} />
          </motion.div>
        ))}
      </div>
      <motion.span className="font-mono text-[11px] text-zinc-600" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true, amount: 0.5 }} transition={{ delay: 0.5, duration: 0.3 }}>
        pre-warmed · ready to execute
      </motion.span>
    </div>
  );
}

const cardFeatures = [
  { title: "Firecracker microVM Isolation",  description: "Every execution runs in its own KVM-backed Firecracker microVM. cgroup v2 enforces CPU and memory limits per request. VMs are destroyed after use — never reused.", visual: <IsolationVisual /> },
  { title: "Sub-100ms Execution",            description: "A snapshot template is created at startup — all pool VMs restore from it. Python executes in ~82ms end-to-end. Cold starts are pooled away from your critical path.", visual: <SpeedometerVisual /> },
  { title: "Python, Node.js, Bash & Go",     description: "Four runtimes out of the box. Python and Node.js run via a persistent kernel bridge — the interpreter is already warm inside the VM before your code arrives.", visual: <RuntimeVisual /> },
  { title: "Persistent Sessions",            description: "Create a session VM where variables survive across multiple run() calls. Free tier: 5 min idle / 2h max. Pro: 15 min idle / 24h max. State lives in RAM.", visual: <SessionVisual /> },
  { title: "Execution Metrics",              description: "Every run is tracked in a ring buffer of the last 1,000 executions. Query /metrics for P50, P95, P99 latency, success rate, queue depth, and active VM count.", visual: <MetricsVisual /> },
  { title: "Pre-warmed VM Pool",             description: "VMs are booted and kernel-bridged before your request arrives. The pool replenishes automatically after each execution — your workload never waits for a cold start.", visual: <PoolVisual /> },
];

const cardVariants = {
  hidden:   { opacity: 0, y: 30 },
  visible:  { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

// ─── Section ──────────────────────────────────────────────────────────────────

export function Features() {
  const [active, setActive] = useState("execute");
  const current = apiFeatures.find((f) => f.id === active)!;

  return (
    <>
      {/* ── Part 1: Built for Machines (6-card grid) ── */}
      <section className="px-6 py-24 md:py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.5 }}
          className="mx-auto max-w-6xl"
        >
          <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">
            <span className="text-primary">Built for Machines.</span>
            <br />
            <span className="text-zinc-500">Controlled by You.</span>
          </h2>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.1 }}
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.09 } } }}
          className="mx-auto mt-16 max-w-6xl grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3"
        >
          {cardFeatures.map((f) => (
            <motion.div
              key={f.title}
              variants={cardVariants}
              className="group rounded-xl border border-zinc-800/50 bg-surface overflow-hidden transition-colors duration-200 hover:border-zinc-700"
            >
              <div className="relative h-[160px] lg:h-[200px] bg-elevated flex items-center justify-center overflow-hidden">
                {f.visual}
              </div>
              <div className="p-6">
                <h3 className="font-mono text-sm font-medium tracking-wide text-primary">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary">{f.description}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* ── Part 2: Programmatic Control (clickable list + code window) ── */}
      <section className="px-6 py-24 md:py-32">
        <div className="mx-auto max-w-6xl">

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">
              <span className="text-primary">Programmatic Control.</span>
              <br />
              <span className="text-zinc-500">File, Git, LSP, and Execute API.</span>
            </h2>
          </motion.div>

          <div className="mt-16 grid grid-cols-1 gap-12 lg:grid-cols-[2fr_3fr] lg:items-stretch">

            {/* Left: clickable feature list */}
            <motion.div
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5 }}
              className="flex flex-col h-full divide-y divide-zinc-800/60"
            >
              {apiFeatures.map((f) => {
                const isActive = f.id === active;
                return (
                  <button key={f.id} onClick={() => setActive(f.id)} className="flex-1 w-full text-left">
                    <div className={`flex gap-4 py-6 first:pt-0 last:pb-0 transition-opacity duration-200 ${isActive ? "opacity-100" : "opacity-40 hover:opacity-70"}`}>
                      <div className={`mt-0.5 shrink-0 transition-colors duration-200 ${isActive ? "text-accent" : "text-zinc-500"}`}>
                        {f.icon}
                      </div>
                      <div>
                        <h3 className={`font-mono text-sm font-medium transition-colors duration-200 ${isActive ? "text-primary" : "text-secondary"}`}>
                          {f.title}
                        </h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-secondary">{f.description}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </motion.div>

            {/* Right: code window */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="rounded-xl border border-zinc-800 overflow-hidden shadow-2xl"
              style={{ background: "#0d0d0f" }}
            >
              <div className="flex items-center gap-1.5 px-4 py-3 border-b border-zinc-800/70">
                <div className="h-3 w-3 rounded-full bg-red-500/60" />
                <div className="h-3 w-3 rounded-full bg-yellow-500/60" />
                <div className="h-3 w-3 rounded-full bg-green-500/60" />
                <AnimatePresence mode="wait">
                  <motion.span key={current.filename} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="ml-3 font-mono text-xs text-zinc-500">
                    {current.filename}
                  </motion.span>
                </AnimatePresence>
              </div>

              <div className="p-6 overflow-auto hide-scrollbar h-[280px]">
                <AnimatePresence mode="wait">
                  <motion.div key={active} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                    {current.code}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="border-t border-zinc-800/70 px-6 py-4" style={{ background: "#0a0a0c" }}>
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-success" />
                  <span className="font-mono text-xs text-zinc-500">output</span>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="font-mono text-xs space-y-1">
                    {OUTPUT[active]}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

    </>
  );
}
