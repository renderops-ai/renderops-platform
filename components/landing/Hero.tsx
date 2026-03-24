"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import Link from "next/link";

const phrases = [
  { left: "Faster",  right: "AI Agents" },
  { left: "Secure",  right: "Reinforcement Learning" },
  { left: "Cheaper", right: "Code Execution Judges" },
];

export function Hero() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % phrases.length), 3000);
    return () => clearInterval(t);
  }, []);

  const { left, right } = phrases[index];

  return (
    <section className="flex min-h-screen flex-col items-center justify-center gap-10 px-6 pt-14 text-center">

      {/* Headline */}
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-6xl font-semibold tracking-tight text-primary sm:text-7xl"
      >
        Computer for AI
      </motion.h1>

      {/* Three-piece sentence */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="flex items-center justify-center gap-3 text-2xl font-medium sm:text-3xl"
      >
        {/* Left word — cycles */}
        <div className="relative h-10 overflow-hidden flex items-center justify-center w-[130px] sm:w-[160px]">
          <AnimatePresence mode="wait">
            <motion.span
              key={left}
              initial={{ opacity: 0, y: "100%" }}
              animate={{ opacity: 1, y: 0 }}
              exit={{   opacity: 0, y: "-100%" }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
              className="text-accent whitespace-nowrap absolute"
            >
              {left}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Middle — static anchor */}
        <span className="text-secondary">ai sandbox for</span>

        {/* Right word — cycles */}
        <div className="relative h-10 overflow-hidden flex items-center justify-center w-[320px] sm:w-[400px]">
          <AnimatePresence mode="wait">
            <motion.span
              key={right}
              initial={{ opacity: 0, y: "100%" }}
              animate={{ opacity: 1, y: 0 }}
              exit={{   opacity: 0, y: "-100%" }}
              transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
              className="text-primary whitespace-nowrap absolute"
            >
              {right}
            </motion.span>
          </AnimatePresence>
        </div>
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
