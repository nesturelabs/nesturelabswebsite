"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/ui/LogoMark";

// "/#x" not "#x": a bare hash link only jumps within the current page, so
// from any route other than "/" (e.g. a /services/[slug] page) it silently
// does nothing instead of taking the visitor to that homepage section.
const LINKS = [
  { href: "/#hero", label: "Home" },
  { href: "/#why", label: "About" },
  { href: "/#services", label: "Services" },
  { href: "/#portfolio", label: "Portfolio" },
  { href: "/#blog", label: "Blog" },
  { href: "/#cta", label: "Contact" },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className="fixed inset-x-0 top-[18px] z-50 flex justify-center px-4">
        <nav
          className={`flex items-center gap-7 rounded-full border border-border backdrop-blur-xl transition-all duration-300 ${
            scrolled ? "bg-[#0E0E0F]/[.86] px-2 py-1.5" : "bg-[#0E0E0F]/[.66] px-3 py-2.5"
          }`}
        >
          <Link href="/#hero" className="flex items-center gap-2.5 text-foreground">
            <LogoMark size={30} />
            <span className="h-[26px] w-px flex-none bg-border" />
            <span className="flex flex-col gap-0.5">
              <span className="font-heading text-[13.5px] font-bold leading-none tracking-[0.24em]">NESTURE</span>
              <span className="font-mono text-[10px] font-medium leading-none tracking-[0.42em] text-[#FF6B6B]">
                LABS
              </span>
            </span>
          </Link>
          <div className="hidden items-center gap-0.5 lg:flex">
            {LINKS.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] text-foreground/80 transition-colors hover:bg-[#232328]/70 hover:text-foreground"
              >
                {l.label}
              </Link>
            ))}
          </div>
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground lg:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
              <path d="M2 5h14M2 9h14M2 13h14" />
            </svg>
          </button>
          <Link
            href="/#cta"
            className="hidden whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-[13px] font-medium text-white shadow-[0_0_22px_rgba(229,9,20,0.45)] transition-colors hover:bg-accent-bright sm:flex"
          >
            Get a Quote
          </Link>
        </nav>
      </header>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-2 bg-background/96 backdrop-blur-xl lg:hidden"
        >
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="px-6 py-3.5 font-heading text-2xl text-foreground/80 hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
