"use client";

import { useState, type MouseEvent, type ReactNode } from "react";

/** The sidebar's contents as a collapsible top bar below md. Tapping a link closes it. */
export function MobileNav({ unread, children }: { unread: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);

  function closeOnLink(e: MouseEvent) {
    if ((e.target as HTMLElement).closest("a")) setOpen(false);
  }

  return (
    <div className="sticky top-0 z-40 border-b border-border bg-[#0C0C0E] md:hidden">
      <div className="flex items-center justify-between px-4 py-3">
        <div className="font-mono text-[10px] tracking-[0.22em] text-accent">NESTURE LABS / ADMIN</div>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="admin-mobile-nav"
          className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm"
        >
          {open ? "Close" : "Menu"}
          {!open && unread > 0 && (
            <span className="rounded-full bg-[#E50914] px-1.5 text-[10px] font-semibold text-white">{unread}</span>
          )}
        </button>
      </div>
      {open && (
        <div id="admin-mobile-nav" onClick={closeOnLink} className="border-t border-border px-4 pb-4 pt-2">
          {children}
        </div>
      )}
    </div>
  );
}
