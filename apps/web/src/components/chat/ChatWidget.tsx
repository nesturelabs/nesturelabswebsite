"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// The panel (and its Markdown renderer) only loads once a visitor opens the
// chat, so it costs nothing on pages where nobody does.
const ChatPanel = dynamic(() => import("./ChatPanel").then((m) => m.ChatPanel), {
  ssr: false,
  loading: () => (
    <div className="mb-3 flex h-[min(560px,calc(100svh-230px))] w-[min(380px,calc(100vw-2.5rem))] items-center justify-center rounded-2xl border border-border bg-[#0E0E0F]/95 text-[12px] text-muted">
      Loading…
    </div>
  ),
});

export function ChatWidget({ companyName }: { companyName: string }) {
  const [open, setOpen] = useState(false);
  // Stays mounted after the first open, so a reply keeps streaming while the panel is closed.
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    // Stacked above the WhatsApp/back-to-top buttons in the same corner -
    // bottom-left is taken by Next.js's own dev-mode indicator badge.
    <div className="fixed bottom-[146px] right-5 z-50 flex flex-col items-end">
      {mounted && <ChatPanel companyName={companyName} hidden={!open} onClose={() => setOpen(false)} />}
      <button
        type="button"
        aria-label={open ? "Close chat" : "Chat with our AI assistant"}
        aria-expanded={open}
        onClick={() => {
          setMounted(true);
          setOpen((v) => !v);
        }}
        className="flex items-center justify-center rounded-full bg-accent text-white shadow-[0_0_24px_rgba(229,9,20,0.4)] transition-colors hover:bg-accent-bright"
        style={{ height: 52, width: 52 }}
      >
        {open ? (
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
            <path d="M4 4l10 10M14 4 4 14" />
          </svg>
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
            <path d="M4 5h16v10H8l-4 4V5Z" strokeLinejoin="round" />
          </svg>
        )}
      </button>
    </div>
  );
}
