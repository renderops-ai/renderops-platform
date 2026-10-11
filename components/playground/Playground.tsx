"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { IconMoon, IconSun } from "@/components/dashboard/icons";
import { useTheme } from "@/components/dashboard/ThemeProvider";
import { DEFAULT_SETTINGS, MODEL, type ChatMessage, type Settings } from "@/lib/playground/request";
import { readChatStream } from "@/lib/playground/stream";
import styles from "./playground.module.css";

type Message = ChatMessage & {
  id: string;
  reasoning?: string;
  finishReason?: string;
  state?: "streaming" | "complete" | "stopped" | "error";
};

export function Playground() {
  const { setTheme } = useTheme();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [settings, setSettings] = useState<Settings>({ ...DEFAULT_SETTINGS });
  const [system, setSystem] = useState("");
  const [active, setActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);
  const [model, setModel] = useState(MODEL);
  const [streaming, setStreaming] = useState(true);
  const [modelOpen, setModelOpen] = useState(false);
  const modelDropdown = useRef<HTMLDivElement>(null);
  const modelTrigger = useRef<HTMLButtonElement>(null);
  const modelOption = useRef<HTMLButtonElement>(null);
  const abort = useRef<AbortController | null>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const pinned = useRef(true);
  const mounted = useRef(true);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      abort.current?.abort();
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  useEffect(() => {
    if (pinned.current && viewport.current) viewport.current.scrollTop = viewport.current.scrollHeight;
  }, [messages, error]);

  useEffect(() => {
    if (!modelOpen) return;
    modelOption.current?.focus();
    function closeOutside(event: PointerEvent) {
      if (!modelDropdown.current?.contains(event.target as Node)) setModelOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [modelOpen]);

  async function copy(text: string, id: string) {
    try {
      if (navigator.clipboard && window.isSecureContext) await navigator.clipboard.writeText(text);
      else {
        // Clipboard API is unavailable on the local LAN HTTP URL.
        const field = document.createElement("textarea");
        field.value = text;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        const ok = document.execCommand("copy");
        field.remove();
        if (!ok) throw new Error("Copy unavailable");
      }
      setCopied(id);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(null), 2000);
    } catch { setError("Could not copy. Select the text to copy it manually."); }
  }

  async function send(text = draft, history = messages) {
    if (!text.trim() || abort.current) return;
    if (!Number.isInteger(settings.max_tokens) || settings.max_tokens < 1 || settings.max_tokens > 8192) {
      setError("Max tokens must be an integer between 1 and 8192.");
      return;
    }
    const controller = new AbortController();
    abort.current = controller;
    const id = `${Date.now()}-assistant`;
    const next = [...history, { id: `${Date.now()}-user`, role: "user" as const, content: text.trim() }];
    const reply: Message = { id, role: "assistant", content: "", reasoning: "", state: "streaming" };
    setMessages([...next, { ...reply }]);
    setDraft("");
    setError(null);
    setActive(true);
    setModelOpen(false);
    pinned.current = true;
    let frame: number | undefined;
    const publish = () => {
      frame = undefined;
      if (mounted.current) setMessages((current) => current.map((message) => message.id === id ? { ...reply } : message));
    };
    try {
      const historyForRequest: ChatMessage[] = next.filter((m) => m.content.trim()).map(({ role, content }) => ({ role, content }));
      if (system.trim()) historyForRequest.unshift({ role: "system", content: system.trim() });
      const response = await fetch("/api/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ model, messages: historyForRequest, ...settings, stream: streaming }),
        signal: controller.signal,
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error || `Request failed (${response.status}).`);
      }
      if (streaming) {
        if (!response.body) throw new Error("The response stream is unavailable.");
        await readChatStream(response.body, (update) => {
          reply.content += update.content ?? "";
          reply.reasoning += update.reasoning ?? "";
          if (update.finishReason) reply.finishReason = update.finishReason;
          // Render at most once per display frame, without artificial typing delays.
          if (frame === undefined) frame = requestAnimationFrame(publish);
        });
      } else {
        const completion = await response.json();
        const choice = completion.choices?.[0];
        if (!choice?.message) throw new Error("The model returned an invalid response.");
        reply.content = choice.message.content ?? "";
        reply.reasoning = choice.message.reasoning_content ?? "";
        reply.finishReason = choice.finish_reason;
      }
      reply.state = controller.signal.aborted ? "stopped" : "complete";
    } catch (cause) {
      reply.state = controller.signal.aborted ? "stopped" : "error";
      if (!controller.signal.aborted && mounted.current) setError(cause instanceof Error ? cause.message : "Something went wrong. Please try again.");
    } finally {
      if (frame !== undefined) cancelAnimationFrame(frame);
      publish();
      abort.current = null;
      if (mounted.current) {
        setActive(false);
        input.current?.focus();
      }
    }
  }

  function retry() {
    const index = messages.findLastIndex((message) => message.role === "user");
    if (index !== -1) void send(messages[index].content, messages.slice(0, index));
  }

  return (
    <div className={`${styles.page} font-ui`}>
      <header className={styles.header}>
        <Link href="/" aria-label="RenderOps home" className={styles.brand}>
          <Image src="/renderops-logo.png" alt="RenderOps" width={96} height={32} className={styles.logo} priority />
        </Link>
        <span className={styles.slash}>/</span><span>Playground</span>
        <div className={styles.headerActions}>
          <button className={styles.iconButton} aria-label="Toggle theme" onClick={() => {
            const light = document.documentElement.dataset.theme === "light" || (!document.documentElement.dataset.theme && matchMedia("(prefers-color-scheme: light)").matches);
            setTheme(light ? "dark" : "light");
          }}><span className={styles.sun}><IconSun /></span><span className={styles.moon}><IconMoon /></span></button>
        </div>
      </header>
      <div className={styles.titlebar}>
        <h1>Playground</h1>
        <button className={styles.secondaryButton} disabled={active || !messages.length} onClick={() => {
          setMessages([]); setError(null); input.current?.focus();
        }}><span aria-hidden="true">＋</span> New chat</button>
      </div>
      <main className={styles.workspace}>
        <section className={styles.chat} aria-label="Chat playground">
          <div className={styles.chatHeader}><ChatIcon /><span>Chat</span></div>
          <div className={styles.messages} ref={viewport} onScroll={() => {
            const el = viewport.current;
            if (el) pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
          }}>
            {!messages.length ? <div className={styles.empty}><div className={styles.emptyMark}><ChatIcon /></div><h2>Start a conversation</h2></div> : <div className={styles.transcript}>{messages.map((message) => <article key={message.id} className={`${styles.message} ${message.role === "user" ? styles.userMessage : styles.agentMessage}`}>
              <div className={styles.messageHeading}>
                <div className={styles.sender}>
                  {message.role === "user" ? (
                    <>
                      <span className={styles.userIcon} aria-hidden="true">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                      </span>
                      <strong>You</strong>
                    </>
                  ) : (
                    <>
                      <span className={styles.agentIcon} aria-hidden="true">Q</span>
                      <strong>Qwen</strong>
                    </>
                  )}
                </div>
                {!!message.content && <button className={styles.copyButton} onClick={() => void copy(message.content, message.id)} aria-label={`Copy ${message.role === "user" ? "prompt" : "response"}`}>{copied === message.id ? "Copied" : "Copy"}</button>}
              </div>
              {!!message.reasoning && <details className={styles.reasoning}><summary>Reasoning</summary><div>{message.reasoning}</div></details>}
              <div className={styles.messageText}>{message.content || (message.state === "streaming" ? (streaming ? "" : "Generating…") : message.state === "stopped" ? "Stopped" : "No response.")}{message.state === "streaming" && streaming && <span className={styles.cursor} aria-hidden="true" />}</div>
              {message.finishReason === "length" && <p className={styles.limitNotice}>Token limit reached</p>}
            </article>)}</div>}
          </div>
          <div className={styles.composerArea}>
            {error && <div className={styles.error} role="alert"><span>{error}</span>{messages.length > 0 && <button disabled={active} onClick={retry}>Retry</button>}</div>}
            <form className={styles.composer} onSubmit={(event) => { event.preventDefault(); void send(); }}>
              <textarea ref={input} aria-label="Message" placeholder="Message Qwen…" value={draft} onChange={(event) => setDraft(event.target.value)} rows={3} maxLength={32000} onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); }
              }} />
              <div className={styles.composerBottom}>{active ? <button type="button" className={styles.sendButton} onClick={() => abort.current?.abort()}><span className={styles.stopIcon} /> Stop</button> : <button type="submit" className={styles.sendButton} disabled={!draft.trim()}>Send <Arrow /></button>}</div>
            </form>
            <span className="sr-only" role="status" aria-live="polite">{active ? "Generating response" : "Ready"}</span>
          </div>
        </section>
        <aside className={styles.settings} aria-label="Model settings">
          <div className={styles.settingsHeader}><h2>Configuration</h2><button type="button" disabled={active} onClick={() => { setSettings({ ...DEFAULT_SETTINGS }); setStreaming(true); }} className={styles.textButton}>Reset</button></div>
          <fieldset disabled={active}>
            <div className={styles.settingsSection}>
            <span id="model-label" className={styles.fieldLabel}>Model</span>
            <div className={styles.modelDropdown} ref={modelDropdown} onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setModelOpen(false);
            }} onKeyDown={(event) => {
              if (event.key === "Escape") { event.preventDefault(); setModelOpen(false); modelTrigger.current?.focus(); }
            }}>
              <button ref={modelTrigger} type="button" className={styles.modelSelect} aria-labelledby="model-label selected-model" aria-haspopup="listbox" aria-expanded={modelOpen} aria-controls="model-options" onClick={() => setModelOpen(!modelOpen)} onKeyDown={(event) => {
                if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); setModelOpen(true); }
              }}>
                <span className={styles.modelIcon} aria-hidden="true">Q</span><span className={styles.modelName}><strong id="selected-model">Qwen 3.8</strong><span>27B · FP8</span></span><Chevron open={modelOpen} />
              </button>
              {modelOpen && <div id="model-options" role="listbox" aria-labelledby="model-label" className={styles.modelMenu}>
                <button ref={modelOption} type="button" role="option" aria-selected={model === MODEL} className={styles.modelOption} onClick={() => { setModel(MODEL); setModelOpen(false); modelTrigger.current?.focus(); }}>
                  <span className={styles.modelIcon} aria-hidden="true">Q</span><span className={styles.modelName}><strong>Qwen 3.8</strong><span>27B · FP8</span></span><span className={styles.modelCheck} aria-hidden="true">✓</span>
                </button>
              </div>}
            </div>
            <label htmlFor="system-prompt" className={styles.fieldLabel}>System prompt</label>
            <textarea id="system-prompt" className={styles.systemPrompt} rows={3} value={system} maxLength={8000} onChange={(event) => setSystem(event.target.value)} placeholder="Optional" />
            </div>
            <div className={styles.parameters}>
              <h3>Parameters</h3>
              <div className={styles.thinkingRow}><label htmlFor="thinking">Thinking</label><button id="thinking" type="button" role="switch" aria-checked={settings.enable_thinking} aria-label="Thinking" className={`${styles.toggle} ${settings.enable_thinking ? styles.toggleOn : ""}`} onClick={() => setSettings({ ...settings, enable_thinking: !settings.enable_thinking })}><span /></button></div>
              <div className={styles.streamingRow}><label htmlFor="streaming">Streaming</label><button id="streaming" type="button" role="switch" aria-checked={streaming} aria-label="Streaming" className={`${styles.toggle} ${streaming ? styles.toggleOn : ""}`} onClick={() => setStreaming(!streaming)}><span /></button></div>
              <div className={styles.numberField}><label htmlFor="max-tokens">Max tokens</label><input id="max-tokens" type="number" min={1} max={8192} step={1} value={settings.max_tokens} onChange={(event) => setSettings({ ...settings, max_tokens: Number(event.target.value) })} /></div>
              <Range label="Temperature" name="temperature" value={settings.temperature} min={0} max={2} step={0.1} onChange={(value) => setSettings({ ...settings, temperature: value })} />
              <Range label="Top P" name="top-p" value={settings.top_p} min={0.01} max={1} step={0.01} onChange={(value) => setSettings({ ...settings, top_p: value })} />
              <Range label="Top K" name="top-k" value={settings.top_k} min={1} max={100} step={1} onChange={(value) => setSettings({ ...settings, top_k: value })} />
              <Range label="Presence penalty" name="presence-penalty" value={settings.presence_penalty} min={-2} max={2} step={0.1} onChange={(value) => setSettings({ ...settings, presence_penalty: value })} />
            </div>
          </fieldset>
        </aside>
      </main>
    </div>
  );
}

function Arrow() {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function ChatIcon() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M7 8h10M7 12h6M5 3h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H9l-6 3V5a2 2 0 0 1 2-2Z" strokeLinejoin="round" strokeLinecap="round" /></svg>;
}

function Chevron({ open }: { open: boolean }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" style={{ transform: open ? "rotate(180deg)" : undefined }}><path d="m7 10 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function Range({ label, name, value, min, max, step, onChange }: { label: string; name: string; value: number; min: number; max: number; step: number; onChange: (value: number) => void }) {
  return <div className={styles.rangeField}><div><label htmlFor={name}>{label}</label><output htmlFor={name}>{value}</output></div><input id={name} type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} style={{ "--range-progress": `${(value - min) / (max - min) * 100}%` } as React.CSSProperties} /></div>;
}
