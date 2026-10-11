"use client";

import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { CompylerLogo } from "@/components/landing/CompylerLogo";

const NAV_LINKS = [
  { label: "Inference", href: "/inference" },
  { label: "Docs", href: "/docs" },
  { label: "API", href: "/docs/api" },
  { label: "Pricing", href: "#pricing" },
  { label: "Blog", href: "/blog" },
];

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  );
}

function AuthModal({ onClose }: { onClose: () => void }) {
  async function handleOAuth(provider: "github" | "google") {
    await authClient.signIn.social({ provider, callbackURL: "/dashboard" });
  }

  return (
    // Backdrop
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center px-4"
      style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
    >
      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 8 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()} // don't close when clicking inside
        className="w-full max-w-sm rounded-xl border border-zinc-800 bg-surface p-6 shadow-2xl"
      >
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-primary">Sign in to RenderOps</h2>
          <p className="mt-1 text-sm text-secondary">$20 free credit. No card required.</p>
        </div>

        {/* OAuth buttons */}
        <div className="space-y-3">
          <button
            onClick={() => handleOAuth("github")}
            className="flex w-full items-center justify-center gap-3 rounded-md border border-zinc-800 bg-elevated px-4 py-3 text-sm font-medium text-primary transition-colors hover:border-zinc-700 hover:bg-zinc-700/50"
          >
            <GitHubIcon />
            Continue with GitHub
          </button>
          <button
            onClick={() => handleOAuth("google")}
            className="flex w-full items-center justify-center gap-3 rounded-md border border-zinc-800 bg-elevated px-4 py-3 text-sm font-medium text-primary transition-colors hover:border-zinc-700 hover:bg-zinc-700/50"
          >
            <GoogleIcon />
            Continue with Google
          </button>
        </div>

        {/* Legal */}
        <p className="mt-4 text-center text-xs text-tertiary">
          By continuing you agree to our{" "}
          <a href="/terms" className="underline hover:text-secondary">Terms</a>
          {" "}and{" "}
          <a href="/privacy" className="underline hover:text-secondary">Privacy Policy</a>.
        </p>
      </motion.div>
    </motion.div>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  // Transparent over the hero; frosts (blur + faint bg + bottom border) once scrolled.
  const { scrollY } = useScroll();
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8));

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -10 }}
        animate={{
          opacity: 1,
          y: 0,
          backgroundColor: scrolled ? "rgba(3,3,3,0.7)" : "rgba(3,3,3,0)",
          backdropFilter: scrolled ? "blur(8px)" : "blur(0px)",
          borderColor: scrolled ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0)",
        }}
        transition={{ duration: 0.4 }}
        className="fixed inset-x-0 top-0 z-40 border-b border-solid"
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          {/* Logo */}
          <Link href="/" aria-label="RenderOps home" onClick={() => setMenuOpen(false)}>
            <CompylerLogo />
          </Link>

          {/* Center nav */}
          <nav className="hidden items-center gap-8 font-mono md:flex">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                className={`text-xs uppercase tracking-[0.1em] transition-colors hover:text-primary ${pathname === l.href ? "text-primary" : "text-secondary"}`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Right: CTA */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={menuOpen}
              aria-controls="mobile-site-nav"
              onClick={() => setMenuOpen((value) => !value)}
              className="flex h-9 w-9 items-center justify-center border border-white/15 text-primary md:hidden"
            >
              <span aria-hidden="true" className="text-lg leading-none">{menuOpen ? "×" : "☰"}</span>
            </button>
            <button
              onClick={() => setOpen(true)}
              className="rounded-sm bg-primary px-3 py-2 font-mono text-[10px] font-medium uppercase tracking-[0.1em] text-black transition-opacity hover:opacity-90 sm:px-5 sm:text-xs"
            >
              Get started
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="mobile-site-nav" aria-label="Mobile navigation" className="border-t border-white/10 bg-[#080808] px-6 py-3 md:hidden">
            {NAV_LINKS.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                aria-current={pathname === l.href ? "page" : undefined}
                onClick={() => setMenuOpen(false)}
                className={`block py-3 font-mono text-xs uppercase tracking-[0.12em] ${pathname === l.href ? "text-cyan-400" : "text-secondary"}`}
              >
                {l.label}
              </Link>
            ))}
          </nav>
        )}
      </motion.header>

      {/* Sign-in modal */}
      <AnimatePresence>
        {open && <AuthModal onClose={() => setOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
