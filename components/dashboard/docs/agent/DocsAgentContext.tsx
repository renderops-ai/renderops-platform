"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { getAgentResponse, type Block } from "./agentResponses";

export type AgentMessage = {
  id: string;
  role: "user" | "agent";
  blocks: Block[];
  pending?: boolean;
};

type AgentState = {
  open: boolean;
  expanded: boolean;
  messages: AgentMessage[];
  ask: (question: string) => void;
  openEmpty: () => void;
  close: () => void;
  clear: () => void;
  toggleExpand: () => void;
};

const Ctx = createContext<AgentState | null>(null);

// Simulated "thinking" delay before the scripted reply appears.
const REPLY_DELAY_MS = 550;

export function DocsAgentProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [messages, setMessages] = useState<AgentMessage[]>([]);
  const idRef = useRef(0);
  const nextId = () => `m${++idRef.current}`;

  const ask = useCallback((question: string) => {
    const q = question.trim();
    if (!q) return;
    setOpen(true);

    const userMsg: AgentMessage = { id: nextId(), role: "user", blocks: [{ type: "text", text: q }] };
    const pendingId = nextId();
    const pendingMsg: AgentMessage = { id: pendingId, role: "agent", blocks: [], pending: true };
    setMessages((prev) => [...prev, userMsg, pendingMsg]);

    setTimeout(() => {
      const blocks = getAgentResponse(q);
      setMessages((prev) =>
        prev.map((m) => (m.id === pendingId ? { ...m, blocks, pending: false } : m))
      );
    }, REPLY_DELAY_MS);
  }, []);

  const openEmpty = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  const clear = useCallback(() => setMessages([]), []);
  const toggleExpand = useCallback(() => setExpanded((e) => !e), []);

  return (
    <Ctx.Provider value={{ open, expanded, messages, ask, openEmpty, close, clear, toggleExpand }}>
      {children}
    </Ctx.Provider>
  );
}

export function useDocsAgent() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useDocsAgent must be used within DocsAgentProvider");
  return ctx;
}
