"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

type Tab = "python" | "typescript" | "curl";

// ─── plain text for clipboard ───────────────────────────────────────────────
const PLAIN: Record<Tab, string> = {
  python: `from renderops import Sandbox

sb = Sandbox()
result = sb.run("print('hello from a Firecracker VM')")

print(result.stdout)    # hello from a Firecracker VM
print(result.exec_ms)   # 38`,

  typescript: `import { Sandbox } from 'renderops'

const sb = await Sandbox.create()
const result = await sb.run("console.log('hello from a Firecracker VM')")

console.log(result.stdout)    // hello from a Firecracker VM
console.log(result.execMs)    // 38`,

  curl: `curl https://api.renderops.dev/v1/execute \\
  -H "Authorization: Bearer $API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"code": "print(42)", "runtime": "python3"}'

# {"stdout": "42\\n", "exec_ms": 35, "exit_code": 0}`,
};

// ─── color tokens ────────────────────────────────────────────────────────────
const K  = ({ c }: { c: string }) => <span style={{ color: "#c792ea" }}>{c}</span>; // keyword
const S  = ({ c }: { c: string }) => <span style={{ color: "#c3e88d" }}>{c}</span>; // string
const Cm = ({ c }: { c: string }) => <span style={{ color: "#546e7a" }}>{c}</span>; // comment
const Cl = ({ c }: { c: string }) => <span style={{ color: "#ffcb6b" }}>{c}</span>; // class
const Fn = ({ c }: { c: string }) => <span style={{ color: "#82aaff" }}>{c}</span>; // function
const Pu = ({ c }: { c: string }) => <span style={{ color: "#89ddff" }}>{c}</span>; // punctuation
const Nm = ({ c }: { c: string }) => <span style={{ color: "#f78c6c" }}>{c}</span>; // number
const T  = ({ c }: { c: string }) => <span style={{ color: "#eeffff" }}>{c}</span>; // plain text

function Line({ children }: { children: React.ReactNode }) {
  return <div className="leading-6">{children}</div>;
}

// ─── highlighted blocks ──────────────────────────────────────────────────────
const PYTHON = (
  <div className="font-mono text-sm">
    <Line><K c="from" /> <T c=" renderops " /><K c="import" /> <Cl c="Sandbox" /></Line>
    <Line>&nbsp;</Line>
    <Line><T c="sb " /><Pu c="=" /><T c=" " /><Cl c="Sandbox" /><Pu c="()" /></Line>
    <Line><T c="result " /><Pu c="=" /><T c=" sb." /><Fn c="run" /><Pu c="(" /><S c={"\"print('hello from a Firecracker VM')\""} /><Pu c=")" /></Line>
    <Line>&nbsp;</Line>
    <Line><K c="print" /><Pu c="(" /><T c="result.stdout" /><Pu c=")" /><T c="    " /><Cm c="# hello from a Firecracker VM" /></Line>
    <Line><K c="print" /><Pu c="(" /><T c="result.exec_ms" /><Pu c=")" /><T c="   " /><Cm c="# 38" /></Line>
  </div>
);

const TYPESCRIPT = (
  <div className="font-mono text-sm">
    <Line><K c="import" /><T c=" " /><Pu c="{{" /> <Cl c="Sandbox" /> <Pu c="}}" /><K c=" from" /> <S c=" 'renderops'" /></Line>
    <Line>&nbsp;</Line>
    <Line><K c="const" /><T c=" sb " /><Pu c="=" /><K c=" await" /> <Cl c="Sandbox" /><Pu c="." /><Fn c="create" /><Pu c="()" /></Line>
    <Line><K c="const" /><T c=" result " /><Pu c="=" /><K c=" await" /><T c=" sb." /><Fn c="run" /><Pu c="(" /><S c={"\"console.log('hello from a Firecracker VM')\""} /><Pu c=")" /></Line>
    <Line>&nbsp;</Line>
    <Line><Fn c="console" /><Pu c="." /><Fn c="log" /><Pu c="(" /><T c="result.stdout" /><Pu c=")" /><T c="    " /><Cm c="// hello from a Firecracker VM" /></Line>
    <Line><Fn c="console" /><Pu c="." /><Fn c="log" /><Pu c="(" /><T c="result.execMs" /><Pu c=")" /><T c="    " /><Cm c="// 38" /></Line>
  </div>
);

const CURL = (
  <div className="font-mono text-sm">
    <Line><Fn c="curl" /><T c=" https://api.renderops.dev/v1/execute " /><Pu c="\" /></Line>
    <Line><T c="  " /><K c="-H" /><T c=" " /><S c={'"Authorization: Bearer $API_KEY"'} /><T c=" " /><Pu c="\" /></Line>
    <Line><T c="  " /><K c="-H" /><T c=" " /><S c={'"Content-Type: application/json"'} /><T c=" " /><Pu c="\" /></Line>
    <Line><T c="  " /><K c="-d" /><T c=" " /><S c={"'{\"code\": \"print(42)\", \"runtime\": \"python3\"}'"} /></Line>
    <Line>&nbsp;</Line>
    <Line><Cm c={'# {"stdout": "42\\n", "exec_ms": 35, "exit_code": 0}'} /></Line>
  </div>
);

const BLOCKS: Record<Tab, React.ReactNode> = {
  python:     PYTHON,
  typescript: TYPESCRIPT,
  curl:       CURL,
};

const TABS: { id: Tab; label: string }[] = [
  { id: "python",     label: "Python"     },
  { id: "typescript", label: "TypeScript" },
  { id: "curl",       label: "cURL"       },
];

// ─── component ───────────────────────────────────────────────────────────────
export function CodeExample() {
  const [active, setActive] = useState<Tab>("python");
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    navigator.clipboard.writeText(PLAIN[active]);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className="px-6 py-24">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="text-center mb-12"
      >
        <p className="font-mono text-xs tracking-[0.2em] uppercase text-accent mb-4">
          Get started
        </p>
        <h2 className="text-3xl font-semibold tracking-tight text-primary sm:text-4xl">
          Running in under a minute
        </h2>
        <p className="mt-3 text-secondary max-w-md mx-auto">
          Spin up a sandbox, run any code, get results back. No infrastructure to manage.
        </p>
      </motion.div>

      {/* Code block */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.15 }}
        className="mx-auto max-w-2xl rounded-xl border border-zinc-800 overflow-hidden"
        style={{ background: "#0d0d0f" }}
      >
        {/* Tab bar */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-4">
          <div className="flex items-center">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActive(tab.id)}
                className={`
                  relative px-4 py-3 text-xs font-medium transition-colors
                  ${active === tab.id ? "text-primary" : "text-tertiary hover:text-secondary"}
                `}
              >
                {tab.label}
                {active === tab.id && (
                  <motion.div
                    layoutId="tab-indicator"
                    className="absolute bottom-0 left-0 right-0 h-px bg-accent"
                  />
                )}
              </button>
            ))}
          </div>

          {/* Copy button */}
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs transition-colors text-tertiary hover:text-secondary hover:bg-elevated"
          >
            <AnimatePresence mode="wait">
              {copied ? (
                <motion.span
                  key="check"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="text-accent"
                >
                  ✓ Copied
                </motion.span>
              ) : (
                <motion.span
                  key="copy"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                >
                  Copy
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>

        {/* Code area */}
        <div className="p-6 overflow-x-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {BLOCKS[active]}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Output panel */}
        <div className="border-t border-zinc-800 px-6 py-4" style={{ background: "#0a0a0c" }}>
          <div className="flex items-center gap-2 mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            <span className="font-mono text-xs text-tertiary">output</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="font-mono text-sm space-y-0.5"
            >
              {active === "curl" ? (
                <>
                  <div><span className="text-tertiary">stdout    </span><span className="text-primary">"42\n"</span></div>
                  <div><span className="text-tertiary">exec_ms   </span><span style={{ color: "#f78c6c" }}>35</span></div>
                  <div><span className="text-tertiary">exit_code </span><span style={{ color: "#c3e88d" }}>0</span></div>
                </>
              ) : (
                <>
                  <div><span className="text-tertiary">stdout    </span><span className="text-primary">hello from a Firecracker VM</span></div>
                  <div><span className="text-tertiary">exec_ms   </span><span style={{ color: "#f78c6c" }}>38</span></div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
}
