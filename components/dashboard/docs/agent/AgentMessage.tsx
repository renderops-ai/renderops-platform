"use client";

import { CopyButton } from "../CopyButton";
import { IconLogo } from "@/components/dashboard/icons";
import type { AgentMessage as Msg } from "./DocsAgentContext";

export function AgentMessage({ message }: { message: Msg }) {
  if (message.role === "user") {
    const text = message.blocks.map((b) => (b.type === "text" ? b.text : "")).join(" ");
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-neutral-800 px-3.5 py-2 text-[13px] leading-[1.5] text-white">
          {text}
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-2.5">
      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border border-neutral-800 bg-neutral-900 text-green-500">
        <IconLogo className="h-3.5 w-3.5" />
      </span>
      <div className="min-w-0 flex-1 space-y-3">
        {message.pending ? (
          <TypingDots />
        ) : (
          message.blocks.map((block, i) =>
            block.type === "text" ? (
              <p key={i} className="text-[13px] leading-[1.6] text-neutral-300">
                {block.text}
              </p>
            ) : (
              <div key={i} className="overflow-hidden rounded-lg border border-neutral-800 bg-neutral-950">
                <div className="flex items-center justify-between border-b border-neutral-800 px-3 py-1.5">
                  <span className="font-mono text-[11px] text-neutral-500">{block.lang}</span>
                  <span className="flex items-center gap-1 text-[11px] text-neutral-500">
                    <CopyButton value={block.code} className="h-5 w-5" />
                  </span>
                </div>
                <pre className="overflow-x-auto px-3 py-2.5 font-mono text-[11.5px] leading-[1.6] text-neutral-300">
                  <code>{block.code}</code>
                </pre>
              </div>
            )
          )
        )}
      </div>
    </div>
  );
}

function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-1">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-neutral-600"
          style={{ animation: "blink 1s infinite", animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  );
}
