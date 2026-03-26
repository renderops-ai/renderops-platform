"use client";

import { createClient } from "@/lib/supabase/client";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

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

// ─── Right panel slide animation ────────────────────────────────────────────

const slides = [
  {
    id: "agent",
    content: (
      <div className="font-mono text-sm leading-7">
        <span className="text-cyan-400/60"># Your AI agent</span><br />
        <span className="text-cyan-300">from</span>
        <span className="text-zinc-200"> renderops </span>
        <span className="text-cyan-300">import</span>
        <span className="text-zinc-200"> Sandbox</span><br /><br />
        <span className="text-zinc-200">sandbox </span>
        <span className="text-zinc-500">= </span>
        <span className="text-cyan-300">Sandbox</span>
        <span className="text-zinc-200">()</span><br />
        <span className="text-zinc-200">result </span>
        <span className="text-zinc-500">= </span>
        <span className="text-zinc-200">sandbox</span>
        <span className="text-zinc-500">.</span>
        <span className="text-cyan-300">run</span>
        <span className="text-zinc-200">(code)</span>
      </div>
    ),
  },
  {
    id: "boot",
    content: (
      <div className="font-mono text-sm leading-7">
        <span className="text-cyan-400/60">$ renderops vm:create</span><br />
        <span className="text-zinc-400">  Allocating microVM...   </span>
        <span className="text-yellow-400">[8ms]</span><br />
        <span className="text-zinc-400">  Booting kernel...       </span>
        <span className="text-yellow-400">[31ms]</span><br />
        <span className="text-zinc-400">  VM ready                </span>
        <span className="text-green-400">[48ms]</span><br />
        <span className="text-zinc-400">  Executing...            </span>
        <span className="text-cyan-400">[3ms]</span>
      </div>
    ),
  },
  {
    id: "output",
    content: (
      <div className="font-mono text-sm leading-7">
        <span className="text-cyan-400/60">{"{"}</span><br />
        <span className="text-zinc-500">  </span>
        <span className="text-cyan-300">"stdout"</span>
        <span className="text-zinc-500">: </span>
        <span className="text-green-400">"Hello from Firecracker VM"</span>
        <span className="text-zinc-500">,</span><br />
        <span className="text-zinc-500">  </span>
        <span className="text-cyan-300">"exit_code"</span>
        <span className="text-zinc-500">: </span>
        <span className="text-zinc-200">0</span>
        <span className="text-zinc-500">,</span><br />
        <span className="text-zinc-500">  </span>
        <span className="text-cyan-300">"duration_ms"</span>
        <span className="text-zinc-500">: </span>
        <span className="text-zinc-200">51</span><br />
        <span className="text-cyan-400/60">{"}"}</span>
      </div>
    ),
  },
];

const features = [
  {
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
      </svg>
    ),
    label: "Firecracker isolation",
  },
  {
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
      </svg>
    ),
    label: "Sub-100ms cold starts",
  },
  {
    icon: (
      <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.5} viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" />
      </svg>
    ),
    label: "Python & REST API",
  },
];

function RightPanel() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="hidden lg:flex flex-col items-center justify-between w-1/2 p-12"
      style={{ background: "linear-gradient(135deg, #0a1f1f 0%, #0d1a2e 100%)" }}
    >
      {/* Top — logo mark */}
      <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-zinc-900 border border-cyan-900/40">
        <span className="text-xl font-bold text-cyan-400 font-mono">{"</>"}</span>
      </div>

      {/* Center — terminal animation */}
      <div className="w-full max-w-sm">
        <div className="rounded-lg border border-cyan-900/30 bg-black/40 overflow-hidden">
          {/* Title bar */}
          <div className="flex items-center gap-2 border-b border-cyan-900/20 px-4 py-3">
            <div className="h-2 w-2 rounded-full bg-red-500/50" />
            <div className="h-2 w-2 rounded-full bg-yellow-500/50" />
            <div className="h-2 w-2 rounded-full bg-green-500/50" />
            <span className="ml-2 text-xs text-cyan-900/80 font-mono">renderops sandbox</span>
          </div>

          {/* Animated content */}
          <div className="relative h-36 px-5 py-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={slides[current].id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 px-5 py-4"
              >
                {slides[current].content}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Slide dots */}
          <div className="flex items-center justify-center gap-2 border-t border-cyan-900/20 px-5 py-3">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`h-1 rounded-full transition-all duration-300 ${
                  i === current ? "w-6 bg-cyan-400" : "w-3 bg-zinc-700 hover:bg-zinc-500"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom — feature highlights */}
      <div className="flex items-center gap-8">
        {features.map((f) => (
          <div key={f.label} className="flex flex-col items-center gap-2 text-center">
            <div className="text-cyan-700">{f.icon}</div>
            <span className="text-xs text-cyan-900/70">{f.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Sign in form ────────────────────────────────────────────────────────────

function SignInContent() {
  const searchParams = useSearchParams();
  const authError = searchParams.get("error");
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.replace("/dashboard");
    });
  }, [router]);

  async function handleOAuthSignIn(provider: "github" | "google") {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  }

  return (
    <main className="flex min-h-screen bg-base">
      {/* Left — form */}
      <div className="flex flex-1 flex-col items-center justify-center px-8 lg:px-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-sm space-y-8"
        >
          {/* Heading */}
          <div>
            <p className="text-sm text-secondary mb-1">renderops</p>
            <h1 className="text-3xl font-semibold tracking-tight text-primary">
              Start for free
            </h1>
            <p className="mt-2 text-sm text-secondary">
              $20 free credit. No card required.
            </p>
          </div>

          {/* Error */}
          {authError && (
            <div className="rounded-md bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
              Authentication failed. Please try again.
            </div>
          )}

          {/* Buttons */}
          <div className="space-y-3">
            <button
              onClick={() => handleOAuthSignIn("github")}
              className="flex w-full items-center justify-center gap-3 rounded-md border border-zinc-800 bg-surface px-4 py-3 text-sm font-medium text-primary transition-colors hover:bg-elevated hover:border-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-base"
            >
              <GitHubIcon />
              Continue with GitHub
            </button>
            <button
              onClick={() => handleOAuthSignIn("google")}
              className="flex w-full items-center justify-center gap-3 rounded-md border border-zinc-800 bg-surface px-4 py-3 text-sm font-medium text-primary transition-colors hover:bg-elevated hover:border-zinc-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-base"
            >
              <GoogleIcon />
              Continue with Google
            </button>
          </div>

          {/* Legal */}
          <p className="text-xs text-tertiary">
            By continuing, you agree to our{" "}
            <a href="/terms" className="underline hover:text-secondary">Terms</a>
            {" "}and{" "}
            <a href="/privacy" className="underline hover:text-secondary">Privacy Policy</a>.
          </p>
        </motion.div>
      </div>

      {/* Right — animated panel */}
      <RightPanel />
    </main>
  );
}

export default function SignInPage() {
  return (
    <Suspense>
      <SignInContent />
    </Suspense>
  );
}
