"use client";

import { useEffect, useRef, useState } from "react";
import { useDocsAgent } from "./DocsAgentContext";

// The "Ask a question… Ctrl+I" entry box shown at the bottom of the docs content.
// Submitting opens the chat drawer with the question as the first message.
export function AskQuestionBar() {
  const { ask, open } = useDocsAgent();
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  // Ctrl+I / Cmd+I focuses the ask box.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "i") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function submit() {
    const q = draft.trim();
    if (!q) return;
    ask(q);
    setDraft("");
  }

  // When the chat drawer is open, the input lives in the drawer instead.
  if (open) return null;

  // Floating, minimalist pill — sticks near the bottom of the content viewport
  // and hovers over the docs (E2B-style) rather than a full-width docked bar.
  return (
    <div className="pointer-events-none sticky bottom-0 z-10 flex justify-center px-6 pb-6">
      <div className="pointer-events-auto flex w-full max-w-[640px] items-center gap-3 rounded-2xl border border-neutral-700/70 bg-neutral-900/80 px-4 py-2.5 shadow-2xl shadow-black/60 backdrop-blur-md transition-colors focus-within:border-neutral-600">
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder="Ask a question..."
          className="min-w-0 flex-1 bg-transparent text-[13.5px] text-white placeholder:text-neutral-500 focus:outline-none"
        />
        <kbd className="rounded border border-neutral-700 px-1.5 py-0.5 font-mono text-[10px] text-neutral-500">
          Ctrl+I
        </kbd>
        <button
          onClick={submit}
          aria-label="Ask"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-green-500 text-black hover:bg-green-400 transition-colors"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" />
          </svg>
        </button>
      </div>
    </div>
  );
}
