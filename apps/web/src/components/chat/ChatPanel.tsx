"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import Markdown, { type Components } from "react-markdown";
import type { ChatEvent } from "@/lib/chat";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  /** UI-only: the team received the visitor's details during this reply. */
  leadSaved?: boolean;
  /** UI-only: this reply failed, so it isn't sent back to the model. */
  failed?: boolean;
}

const STORAGE_KEY = "nl-chat:v1";
// Mirrors the limits enforced by /api/chat.
const MAX_HISTORY = 20;
const MAX_MESSAGE_LENGTH = 2000;
const FALLBACK_REPLY = "Something went wrong on our end. Please try again.";
const SUGGESTIONS = ["What services do you offer?", "Show me work you've done", "How do you price projects?", "I'd like a quote"];

function isChatMessage(value: unknown): value is ChatMessage {
  const m = value as ChatMessage;
  return !!m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string";
}

function loadHistory(): ChatMessage[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isChatMessage) : [];
  } catch {
    return [];
  }
}

function saveHistory(messages: ChatMessage[]) {
  try {
    if (messages.length) localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage is a convenience; the chat works without it.
  }
}

/** The conversation as the model should see it: completed turns only, within the server's limits, starting with the visitor. */
function toApiMessages(messages: ChatMessage[]) {
  const turns = messages
    .filter((m) => !m.failed && m.content.trim())
    .map(({ role, content }) => ({ role, content: content.slice(0, MAX_MESSAGE_LENGTH) }))
    .slice(-MAX_HISTORY);
  while (turns.length && turns[0].role !== "user") turns.shift();
  return turns;
}

const ALLOWED_ELEMENTS = ["p", "strong", "em", "del", "ul", "ol", "li", "a", "code", "br"];

// Built per-panel (not module-level) so an in-page "#section" link can
// minimize the panel on click - otherwise it leaves the floating panel
// covering the very section the visitor just asked to jump to.
function buildMarkdownComponents(onNavigate: () => void): Components {
  return {
    p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
    ul: ({ children }) => <ul className="mb-2 list-disc space-y-1 pl-4 last:mb-0">{children}</ul>,
    ol: ({ children }) => <ol className="mb-2 list-decimal space-y-1 pl-4 last:mb-0">{children}</ol>,
    strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
    code: ({ children }) => <code className="rounded bg-white/5 px-1 py-0.5 font-mono text-[12px]">{children}</code>,
    a: ({ href, children }) => {
      const external = !!href && !href.startsWith("/") && !href.startsWith("#");
      // Minimize the panel for any site-section link ("#x" or "/#x") since it
      // navigates the visitor away from (or within) the current page - not
      // for an external link, which opens in a new tab and leaves it as is.
      const minimizeOnClick = !!href && href.includes("#") && !external;
      return (
        <a
          href={href}
          target={external ? "_blank" : undefined}
          rel={external ? "noopener noreferrer" : undefined}
          onClick={minimizeOnClick ? onNavigate : undefined}
          className="font-medium text-accent-bright underline underline-offset-2 hover:text-foreground"
        >
          {children}
        </a>
      );
    },
  };
}

function TypingDots() {
  return (
    <span className="flex gap-1 py-1" aria-label="Assistant is typing">
      {[0, 150, 300].map((delay) => (
        <span key={delay} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted" style={{ animationDelay: `${delay}ms` }} />
      ))}
    </span>
  );
}

export function ChatPanel({ companyName, hidden, onClose }: { companyName: string; hidden: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [input, setInput] = useState("");
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const markdownComponents = useMemo(() => buildMarkdownComponents(onClose), [onClose]);

  useEffect(() => {
    setMessages(loadHistory());
    setLoaded(true);
    return () => abortRef.current?.abort();
  }, []);

  useEffect(() => {
    if (loaded && !streaming) saveHistory(messages);
  }, [messages, loaded, streaming]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (!hidden) inputRef.current?.focus();
  }, [hidden]);

  function patchLast(patch: (m: ChatMessage) => ChatMessage) {
    setMessages((cur) => (cur.length ? [...cur.slice(0, -1), patch(cur[cur.length - 1])] : cur));
  }

  function applyEvent(event: ChatEvent) {
    if (event.type === "text") {
      patchLast((m) => ({ ...m, content: m.content + event.text }));
    } else if (event.type === "lead_saved") {
      patchLast((m) => ({ ...m, leadSaved: true }));
    } else if (event.type === "guide") {
      // Handed to the robot spider (components/robospider), which takes the visitor there.
      window.dispatchEvent(new CustomEvent("robospider:guide", { detail: event }));
    } else {
      patchLast((m) =>
        m.content ? { ...m, content: `${m.content}\n\n_${event.message}_` } : { ...m, content: event.message, failed: true },
      );
    }
  }

  async function send(text: string) {
    const question = text.trim().slice(0, MAX_MESSAGE_LENGTH);
    if (!question || streaming) return;
    setInput("");
    const history: ChatMessage[] = [...messages, { role: "user", content: question }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setStreaming(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: toApiMessages(history) }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const body: { error?: string } | null = await res.json().catch(() => null);
        throw new Error(body?.error || FALLBACK_REPLY);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        let newline: number;
        while ((newline = buffer.indexOf("\n")) >= 0) {
          const line = buffer.slice(0, newline).trim();
          buffer = buffer.slice(newline + 1);
          if (line) applyEvent(JSON.parse(line) as ChatEvent);
        }
      }
      patchLast((m) => (m.content ? m : { ...m, content: FALLBACK_REPLY, failed: true }));
    } catch (err) {
      if (controller.signal.aborted) {
        patchLast((m) => (m.content ? m : { ...m, content: "_Stopped._", failed: true }));
      } else {
        const message = err instanceof Error && err.message ? err.message : FALLBACK_REPLY;
        patchLast((m) =>
          m.content ? { ...m, content: `${m.content}\n\n_The connection dropped, so this reply may be incomplete._` } : { ...m, content: message, failed: true },
        );
      }
    } finally {
      abortRef.current = null;
      setStreaming(false);
    }
  }

  function reset() {
    abortRef.current?.abort();
    setMessages([]);
    inputRef.current?.focus();
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    void send(input);
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void send(input);
    }
  }

  return (
    <div
      role="dialog"
      aria-label={`${companyName} assistant`}
      className={`${hidden ? "hidden" : "flex"} mb-3 h-[min(560px,calc(100svh-230px))] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-2xl border border-border bg-[#0E0E0F]/95 shadow-[0_20px_60px_rgba(0,0,0,0.5)] backdrop-blur-md`}
    >
      <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="h-2 w-2 rounded-full bg-accent shadow-[0_0_10px_#E50914]" />
          <div>
            <div className="font-heading text-[13.5px] font-semibold">{companyName} Assistant</div>
            <div className="font-mono text-[9.5px] tracking-[0.14em] text-muted">AI · REPLIES IN SECONDS</div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={reset}
              className="rounded-full px-2.5 py-1 text-[11.5px] text-muted transition-colors hover:text-foreground"
            >
              New chat
            </button>
          )}
          <button type="button" aria-label="Close chat" onClick={onClose} className="p-1 text-muted transition-colors hover:text-foreground">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
              <path d="M3 3l10 10M13 3 3 13" />
            </svg>
          </button>
        </div>
      </header>

      <div ref={listRef} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-4 text-[13px] leading-[1.6]">
        <div className="max-w-[88%] rounded-xl rounded-bl-sm border border-border bg-[#141417] px-3.5 py-2.5 text-muted">
          Hi, I&apos;m the {companyName} assistant. Ask me about our services, past work or pricing, or tell me about your project
          and I&apos;ll pass it to the team.
        </div>

        {messages.map((m, i) =>
          m.role === "user" ? (
            <div key={i} className="ml-auto max-w-[88%] whitespace-pre-wrap rounded-xl rounded-br-sm bg-accent px-3.5 py-2.5 text-white">
              {m.content}
            </div>
          ) : (
            <div key={i} className="max-w-[88%]">
              <div
                className={`rounded-xl rounded-bl-sm border border-border bg-[#141417] px-3.5 py-2.5 ${m.failed ? "text-muted" : "text-foreground"}`}
              >
                {m.content ? (
                  <Markdown allowedElements={ALLOWED_ELEMENTS} unwrapDisallowed components={markdownComponents}>
                    {m.content}
                  </Markdown>
                ) : (
                  <TypingDots />
                )}
              </div>
              {m.leadSaved && (
                <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-1 font-mono text-[10px] tracking-[0.08em] text-foreground">
                  <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                    <path d="M2.5 6.5 5 9l4.5-6" />
                  </svg>
                  SENT TO THE TEAM
                </div>
              )}
            </div>
          ),
        )}

        {messages.length === 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => void send(s)}
                className="rounded-full border border-border px-3 py-1.5 text-[12px] text-muted transition-colors hover:border-accent hover:text-foreground"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={onSubmit} className="flex items-end gap-2 border-t border-border p-3">
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
          maxLength={MAX_MESSAGE_LENGTH}
          placeholder="Ask a question…"
          aria-label="Message"
          className="max-h-28 min-w-0 flex-1 resize-none rounded-2xl border border-border bg-[#141417] px-3.5 py-2.5 text-[13px] text-foreground outline-none placeholder:text-muted focus:border-accent"
        />
        {streaming ? (
          <button
            type="button"
            onClick={() => abortRef.current?.abort()}
            aria-label="Stop the reply"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-accent"
          >
            <span className="h-3 w-3 rounded-[2px] bg-current" />
          </button>
        ) : (
          <button
            type="submit"
            disabled={!input.trim()}
            aria-label="Send message"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-white transition-colors hover:bg-accent-bright disabled:opacity-40"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
              <path d="M14 2 2 7.5l5 1.5 1.5 5L14 2Z" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </form>
      <p className="px-4 pb-2.5 text-center text-[10px] text-muted">Answers are written by AI (Claude) and can be wrong.</p>
    </div>
  );
}
