"use client";

import { useState } from "react";
import { IconCopy, IconCheck } from "./icons";

// Copy-to-clipboard button used in code blocks and the quick-reference card.
export function CopyButton({ value, className = "" }: { value: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable (e.g. insecure context) — silently ignore.
    }
  }

  return (
    <button
      onClick={copy}
      aria-label="Copy to clipboard"
      className={`grid place-items-center rounded-md text-neutral-500 hover:text-neutral-200 transition-colors ${className}`}
    >
      {copied ? <IconCheck className="h-4 w-4 text-green-500" /> : <IconCopy className="h-4 w-4" />}
    </button>
  );
}
