"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { FlowDiagram } from "./FlowDiagram";

export function Hero() {
  return (
    <section className="flex min-h-screen flex-col items-center justify-center gap-8 px-6 pt-14 text-center">

      {/* Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-3xl font-semibold tracking-tight text-primary sm:text-5xl lg:text-6xl"
      >
        Run Agents. Not Servers.
      </motion.h1>

      {/* Flow diagram */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="w-full flex justify-center"
      >
        <FlowDiagram />
      </motion.div>

      {/* Subtext */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.35 }}
        className="max-w-md text-lg text-secondary"
      >
        Isolated Firecracker VM sandboxes for AI agents.
        Fast, secure, and 5× cheaper.
      </motion.p>

      {/* CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.45 }}
        className="flex items-center gap-4"
      >
        <Link
          href="/sign-in"
          className="rounded-md bg-accent px-6 py-2.5 text-sm font-medium text-accent-text transition-colors hover:bg-accent-hover"
        >
          Start for free
        </Link>
        <Link
          href="/docs"
          className="rounded-md border border-zinc-800 px-6 py-2.5 text-sm font-medium text-secondary transition-colors hover:bg-elevated hover:text-primary"
        >
          Docs
        </Link>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 0.6 }}
        className="-mt-6 text-xs text-tertiary"
      >
        $20 free credit · No card required
      </motion.p>

    </section>
  );
}
