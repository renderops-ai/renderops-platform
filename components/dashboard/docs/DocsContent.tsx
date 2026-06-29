"use client";

import { useState } from "react";
import { CopyButton } from "./CopyButton";
import {
  IconExternal,
  IconArrowRight,
  IconCheck,
  IconPlus,
  IconBolt,
} from "./icons";
import {
  ENV_SNIPPET,
  PLATFORM_CARDS,
  CHROMIUM_CODE_TS,
  CHROMIUM_CODE_PY,
  CHROMIUM_CONSOLE,
  CLI_COMMANDS,
  FAQ,
} from "./docsData";

// Inline code chip (e.g. create(), kill(), .env).
function Chip({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded bg-neutral-800 px-1.5 py-0.5 font-mono text-[12px] text-neutral-200">
      {children}
    </code>
  );
}

// Dependency-free code renderer: comment lines dimmed, everything else light.
function Code({ code }: { code: string }) {
  return (
    <pre className="overflow-x-auto px-4 py-3 font-mono text-[12.5px] leading-[1.7]">
      <code>
        {code.split("\n").map((line, i) => {
          const trimmed = line.trimStart();
          const isComment = trimmed.startsWith("//") || trimmed.startsWith("#");
          return (
            <div key={i} className={isComment ? "text-neutral-500" : "text-neutral-300"}>
              {line === "" ? " " : line}
            </div>
          );
        })}
      </code>
    </pre>
  );
}

// Tabbed code block (e.g. JavaScript / Python).
function CodeTabs({
  tabs,
  caption,
}: {
  tabs: { label: string; code: string }[];
  caption?: string;
}) {
  const [active, setActive] = useState(0);
  const current = tabs[active];
  return (
    <div className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
      <div className="flex items-center border-b border-neutral-800 px-2">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            onClick={() => setActive(i)}
            className={`relative px-3 py-2.5 text-[12.5px] font-medium transition-colors ${
              i === active ? "text-white" : "text-neutral-500 hover:text-neutral-300"
            }`}
          >
            {t.label}
            {i === active && (
              <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-green-500" />
            )}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-1 pr-1">
          <CopyButton value={current.code} className="h-7 w-7" />
          <span className="grid h-7 w-7 place-items-center text-neutral-600">
            <IconBolt className="h-4 w-4" />
          </span>
        </div>
      </div>
      {caption && (
        <div className="border-b border-neutral-800/60 px-4 pt-3 font-mono text-[11px] text-neutral-600">
          {caption}
        </div>
      )}
      <Code code={current.code} />
    </div>
  );
}

export function DocsContent() {
  return (
    <div className="px-10 py-8">
      {/* Page header */}
      <h1 className="text-[30px] font-semibold text-white" style={{ letterSpacing: "-0.75px" }}>
        Documentation
      </h1>
      <p className="mt-1.5 text-[14px] text-neutral-400">
        Everything needed to go from API key to a running sandbox.
      </p>
      <p className="mt-2 flex items-center gap-2 text-[12px] text-neutral-500">
        <span>5 min read</span>
        <span className="text-neutral-700">•</span>
        <span>Getting started</span>
      </p>

      {/* Introduction */}
      <section id="introduction" className="mt-8 scroll-mt-20">
        <h2 className="text-[18px] font-semibold text-white">Introduction</h2>
        <p className="mt-4 max-w-[640px] text-[14px] leading-[1.7] text-neutral-300">
          Renderops runs your code in isolated Linux microVMs that boot in under 200 ms. Hand a
          sandbox to an AI agent, a CI job, or untrusted user code, and nothing reaches your own
          infrastructure.
        </p>
        <p className="mt-4 max-w-[640px] text-[14px] leading-[1.7] text-neutral-300">
          You're billed per second of runtime, metered from <Chip>create()</Chip> to{" "}
          <Chip>kill()</Chip>. A sandbox that's sleeping bills at 25% of the running rate, so idle
          work stays cheap.
        </p>
      </section>

      {/* Quickstart */}
      <section id="quickstart" className="mt-10 scroll-mt-20">
        <h2 className="text-[18px] font-semibold text-white">Quickstart</h2>
        <p className="mt-4 max-w-[640px] text-[14px] leading-[1.7] text-neutral-300">
          Go from zero to a running sandbox in under 5 minutes. Every step is isolated, reproducible,
          and production-ready from day one.
        </p>

        <div className="mt-6">
          {/* Step 1 — complete */}
          <Step n={1} complete title="Create a Renderops account" connector>
            <p className="text-[13.5px] leading-[1.7] text-neutral-400">
              Every new account gets <span className="font-medium text-white">$25 in free credits</span> —
              enough for hundreds of sandbox-hours. No credit card required to start.
            </p>
            <div className="mt-3 flex justify-end">
              <span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-green-500">
                <IconCheck className="h-3.5 w-3.5" /> Complete
              </span>
            </div>
          </Step>

          {/* Step 2 — active / expanded */}
          <Step n={2} active title="Copy your API key" connector>
            <p className="text-[13.5px] leading-[1.7] text-neutral-400">
              Your API key authenticates every SDK call. Treat it like a password — never commit it
              to source control. Add it to your <Chip>.env</Chip> file.
            </p>
            <div className="mt-4">
              <CodeTabs
                tabs={[
                  { label: "JavaScript", code: ENV_SNIPPET },
                  { label: "Python", code: ENV_SNIPPET },
                ]}
              />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <a
                href="/dashboard/keys"
                className="inline-flex items-center gap-2 rounded-lg border border-neutral-700 px-3.5 py-2 text-[12.5px] font-medium text-white hover:bg-neutral-900 transition-colors"
              >
                <IconArrowRight className="h-4 w-4" /> Go to API Keys
              </a>
              <button className="rounded-lg bg-white px-3.5 py-2 text-[12.5px] font-medium text-black hover:bg-neutral-200 transition-colors">
                Mark complete
              </button>
            </div>
          </Step>

          {/* Steps 3-5 — collapsed */}
          <Step n={3} title="Install the SDK" connector />
          <Step n={4} title="Create your first sandbox" connector />
          <Step n={5} title="Pause or kill the sandbox" />
        </div>
      </section>

      {/* Platform */}
      <section id="platform" className="mt-12 scroll-mt-20">
        <h2 className="text-[15px] font-bold uppercase tracking-[0.08em] text-white">Platform</h2>
        <p className="mt-3 max-w-[640px] text-[14px] leading-[1.7] text-neutral-400">
          A complete infrastructure layer for AI agents — from code execution to browser control to
          persistent storage.
        </p>
        <div className="mt-5 grid grid-cols-3 gap-4">
          {PLATFORM_CARDS.map((card) => (
            <div
              key={card.title}
              className="group rounded-xl border border-neutral-800 bg-neutral-950 p-5 transition-colors hover:border-neutral-700"
            >
              <div className="flex items-start justify-between">
                <span className="grid h-9 w-9 place-items-center rounded-lg border border-neutral-800 bg-neutral-900 text-neutral-300">
                  <IconBolt className="h-4 w-4" />
                </span>
                <IconExternal className="h-4 w-4 text-neutral-600 transition-colors group-hover:text-neutral-300" />
              </div>
              <h3 className="mt-4 text-[14px] font-semibold text-white">{card.title}</h3>
              <p className="mt-1.5 whitespace-pre-line text-[12.5px] leading-[1.6] text-neutral-400">
                {card.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Browser Automation */}
      <section id="browser-automation" className="mt-12 scroll-mt-20">
        <h2 className="text-[18px] font-semibold text-white">Chromium, headless and ready</h2>
        <p className="mt-4 max-w-[640px] text-[14px] leading-[1.7] text-neutral-300">
          Every sandbox ships with a fully-isolated Chromium instance. Connect via CDP, run
          Playwright, Puppeteer, or any compatible library without any driver setup.
        </p>

        <div className="mt-5 rounded-lg border border-blue-500/25 bg-blue-500/[0.07] px-4 py-3">
          <p className="text-[13px] leading-[1.6] text-neutral-300">
            <span className="font-semibold text-blue-300">Note:</span> The browser instance is
            isolated per sandbox. Cookies, sessions, and local storage never leak between runs —
            making it ideal for multi-tenant AI agents.
          </p>
        </div>

        <div className="mt-5">
          <CodeTabs
            tabs={[
              { label: "TypeScript", code: CHROMIUM_CODE_TS },
              { label: "Python", code: CHROMIUM_CODE_PY },
            ]}
          />
        </div>

        {/* Console output */}
        <div className="mt-4 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
          <div className="flex items-center gap-2 border-b border-neutral-800 px-4 py-2.5">
            <span className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-yellow-500/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-green-500/80" />
            </span>
            <span className="ml-1 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-neutral-500">
              Console output
            </span>
          </div>
          <div className="px-4 py-3 font-mono text-[12px]">
            {CHROMIUM_CONSOLE.map((line, i) => (
              <div key={i} className="flex items-center gap-2.5 py-0.5">
                <span className={line.child ? "text-neutral-600" : "text-green-500"}>
                  {line.child ? "›" : "✔"}
                </span>
                <span className={line.child ? "text-neutral-500" : "text-neutral-300"}>
                  {line.text}
                </span>
                {line.ms && <span className="ml-auto text-neutral-600">{line.ms}</span>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CLI */}
      <section id="cli" className="mt-12 scroll-mt-20">
        <h2 className="text-[18px] font-semibold text-white">CLI</h2>
        <p className="mt-4 max-w-[640px] text-[14px] leading-[1.7] text-neutral-300">
          The renderops CLI gives you full control over sandboxes, templates, and logs without
          leaving your terminal.
        </p>

        <div className="mt-5 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950 px-4 py-3 font-mono text-[12.5px] leading-[1.9]">
          <div className="flex gap-2.5">
            <span className="text-neutral-600">$</span>
            <span className="text-neutral-300">npm install -g @renderops/cli</span>
          </div>
          <div className="flex gap-2.5">
            <span className="text-neutral-600">$</span>
            <span className="text-neutral-300">renderops auth login</span>
          </div>
        </div>

        <div className="mt-4 divide-y divide-neutral-800/70 rounded-xl border border-neutral-800">
          {CLI_COMMANDS.map((c) => (
            <div key={c.cmd} className="flex items-center gap-6 px-4 py-3">
              <code className="w-44 shrink-0 font-mono text-[12.5px] text-green-500">{c.cmd}</code>
              <span className="text-[13px] text-neutral-400">{c.desc}</span>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mt-12 scroll-mt-20">
        <h2 className="text-[18px] font-semibold text-white">Frequently Asked Questions</h2>
        <div className="mt-5 space-y-3">
          {FAQ.map((item) => (
            <FaqRow key={item.q} q={item.q} a={item.a} />
          ))}
        </div>
      </section>
    </div>
  );
}

function Step({
  n,
  title,
  active = false,
  complete = false,
  connector = false,
  children,
}: {
  n: number;
  title: string;
  active?: boolean;
  complete?: boolean;
  connector?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="relative flex gap-4 pb-7">
      {connector && (
        <span className="absolute left-[15px] top-9 bottom-0 w-px bg-neutral-800" aria-hidden />
      )}
      <span
        className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full text-[12px] font-semibold ${
          complete
            ? "bg-green-500 text-black"
            : active
            ? "border border-neutral-600 bg-neutral-900 text-white"
            : "border border-neutral-800 bg-neutral-950 text-neutral-500"
        }`}
      >
        {complete ? <IconCheck className="h-4 w-4" /> : n}
      </span>
      <div className="min-w-0 flex-1 pt-1">
        <h3 className={`text-[14.5px] font-semibold ${children ? "text-white" : "text-neutral-300"}`}>
          {title}
        </h3>
        {children && <div className="mt-2">{children}</div>}
      </div>
    </div>
  );
}

function FaqRow({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="overflow-hidden rounded-xl border border-neutral-800 bg-neutral-950">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className="text-[14px] font-medium text-white">{q}</span>
        <IconPlus
          className={`h-4 w-4 shrink-0 text-neutral-500 transition-transform ${open ? "rotate-45" : ""}`}
        />
      </button>
      {open && (
        <p className="px-5 pb-4 text-[13.5px] leading-[1.7] text-neutral-400">{a}</p>
      )}
    </div>
  );
}
