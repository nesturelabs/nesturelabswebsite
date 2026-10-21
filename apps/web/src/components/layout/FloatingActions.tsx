"use client";

import { useEffect, useState } from "react";

export function FloatingActions({ whatsapp }: { whatsapp: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const digits = whatsapp.replace(/[^\d]/g, "");

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5">
      <a
        href={digits ? `https://wa.me/${digits}` : "#cta"}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        className="nl-whats-cta flex items-center justify-center rounded-full bg-accent text-white hover:bg-accent-bright"
        style={{ height: 52, width: 52 }}
      >
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
          <path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 21l2.2-5.2A8.5 8.5 0 1 1 21 11.5Z" />
          <path d="M8.6 9.2c0 3.2 2.6 5.8 5.8 5.8l1.3-1.6-2-1-1 .9c-1-.5-1.9-1.4-2.4-2.4l.9-1-1-2Z" fill="currentColor" stroke="none" />
        </svg>
      </a>
      <button
        type="button"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        style={{ height: 52, width: 52, opacity: visible ? 1 : 0, pointerEvents: visible ? "auto" : "none" }}
        className="flex items-center justify-center rounded-full border border-border bg-[#0E0E0F]/80 text-muted backdrop-blur-md transition-all hover:border-accent hover:text-foreground"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
          <path d="M9 14V4M4.5 8.5 9 4l4.5 4.5" />
        </svg>
      </button>
    </div>
  );
}
