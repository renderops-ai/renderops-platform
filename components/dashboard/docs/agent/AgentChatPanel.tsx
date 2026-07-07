"use client";

import { useEffect, useRef, useState } from "react";
import { IconLogo } from "@/components/dashboard/icons";
import { useDocsAgent } from "./DocsAgentContext";
import { AgentMessage } from "./AgentMessage";

export function AgentChatPanel() {
  const { open, expanded, messages, ask, close, clear, toggleExpand } = useDocsAgent();
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the latest message.
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, open]);

  if (!open) return null;

  const hasMessages = messages.length > 0;

  function submit() {
    const q = draft.trim();
    if (!q) return;
    ask(q);
    setDraft("");
  }

  return (
    <aside
      className={`fixed inset-y-0 right-0 z-40 flex flex-col border-l border-neutral-800 bg-black transition-[width] duration-200 ${
        expanded ? "w-[520px]" : "w-[360px]"
      }`}
    >
      {/* Header */}
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-neutral-800 px-4">
        <span className="grid h-7 w-7 place-items-center rounded-md border border-neutral-800 bg-neutral-900 text-green-500">
          <IconLogo className="h-4 w-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-[13.5px] font-semibold text-white">Renderops Agent</div>
          <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wide text-green-500">
            <span className="h-1.5 w-1.5 rounded-full bg-green-500" style={{ boxShadow: "0 0 6px #22c55e" }} />
            Live on this page
          </div>
        </div>
        <button onClick={toggleExpand} aria-label="Expand" className="grid h-7 w-7 place-items-center rounded-md text-neutral-500 hover:bg-neutral-900 hover:text-white transition-colors">
          <IconExpand />
        </button>
        <button onClick={clear} aria-label="Clear conversation" className="grid h-7 w-7 place-items-center rounded-md text-neutral-500 hover:bg-neutral-900 hover:text-white transition-colors">
          <IconTrash />
        </button>
        <button onClick={close} aria-label="Close" className="grid h-7 w-7 place-items-center rounded-md text-neutral-500 hover:bg-neutral-900 hover:text-white transition-colors">
          <IconClose />
        </button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-5">
        {!hasMessages ? (
          <p className="mt-2 text-center text-[12.5px] leading-[1.6] text-neutral-500">
            Responses are generated using
            <br />
            AI and may contain mistakes.
          </p>
        ) : (
          <div className="space-y-5">
            {messages.map((m) => (
              <AgentMessage key={m.id} message={m} />
            ))}
          </div>
        )}
      </div>

      {/* Input */}
      <div className="shrink-0 p-3">
        <div className="flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900/60 px-3 py-2">
          <button aria-label="Attach" className="grid h-6 w-6 shrink-0 place-items-center text-neutral-500 hover:text-neutral-300 transition-colors">
            <IconAttach />
          </button>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            placeholder={hasMessages ? "Ask anything..." : "Ask a question..."}
            className="min-w-0 flex-1 bg-transparent text-[13px] text-white placeholder:text-neutral-500 focus:outline-none"
          />
          <button
            onClick={submit}
            aria-label="Send"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-green-500 text-black hover:bg-green-400 transition-colors"
          >
            <IconSend />
          </button>
        </div>
      </div>
    </aside>
  );
}

function IconExpand() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M20.25 20.25v-4.5m0 4.5h-4.5m4.5 0L15 15" />
    </svg>
  );
}
function IconTrash() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
    </svg>
  );
}
function IconClose() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
    </svg>
  );
}
function IconAttach() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path strokeLinecap="round" strokeLinejoin="round" d="m18.375 12.739-7.693 7.693a4.5 4.5 0 0 1-6.364-6.364l10.94-10.94A3 3 0 1 1 19.5 7.372L8.552 18.32m.009-.01-.01.01m5.699-9.941-7.81 7.81a1.5 1.5 0 0 0 2.112 2.13" />
    </svg>
  );
}
function IconSend() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" />
    </svg>
  );
}
