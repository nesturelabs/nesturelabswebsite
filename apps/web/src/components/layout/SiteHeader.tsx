"use client";

import { useEffect, useState } from "react";
import { LocalLink as Link } from "@/components/ui/LocalLink";
import { usePathname } from "next/navigation";
import type { SiteContent } from "@nesturelabs/content";
import { langOf, localPath, stripLang } from "@/lib/i18n";
import { LogoMark } from "@/components/ui/LogoMark";

/** `sinhala`: there is something to switch to. */
export function SiteHeader({ nav, sinhala }: { nav: SiteContent["nav"]; sinhala: boolean }) {
  const pathname = usePathname();
  const lang = langOf(pathname);
  const other = lang === "si" ? "en" : "si";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Escape closes the full-screen menu, as keyboard users expect.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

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
          className={`flex items-center gap-6 rounded-full border border-border/70 backdrop-blur-xl transition-all duration-300 lg:min-w-[880px] lg:justify-between lg:gap-4 xl:gap-6 ${
            scrolled ? "bg-[#0E0E0F]/[.88] px-3 py-2" : "bg-[#0E0E0F]/[.6] px-4 py-2.5"
          }`}
        >
          <Link href="/" className="flex items-center gap-2.5 text-foreground">
            <LogoMark size={30} />
            <span lang="en" className="flex flex-col gap-0.5">
              <span className="font-heading text-[13.5px] font-bold leading-none tracking-[0.24em]">NESTURE</span>
              <span className="font-mono text-[10px] font-medium leading-none tracking-[0.42em] text-[#FF6B6B]">
                LABS
              </span>
            </span>
          </Link>
          <div className="hidden items-center gap-1 lg:flex">
            {nav.links.map((l, i) => (
              <Link
                key={i}
                href={l.href}
                className="whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] xl:px-4 text-foreground/80 transition-colors hover:bg-[#232328]/70 hover:text-foreground"
              >
                {l.label}
              </Link>
            ))}
          </div>
          {/* A full page load on purpose: the whole layout changes language with it. */}
          {(sinhala || lang === "si") && (
            <a
              href={localPath(other, stripLang(pathname))}
              hrefLang={other}
              lang={other}
              aria-label={other === "si" ? "සිංහලෙන් බලන්න" : "View in English"}
              className="flex h-11 min-w-11 items-center justify-center rounded-full border border-border px-3 text-[12.5px] text-foreground/80 transition-colors hover:border-accent hover:text-foreground lg:h-9 lg:min-w-9"
            >
              {other === "si" ? "සිං" : "EN"}
            </a>
          )}
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-foreground lg:hidden"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
              <path d={open ? "M4 4l10 10M14 4L4 14" : "M2 5h14M2 9h14M2 13h14"} />
            </svg>
          </button>
          <Link
            href={nav.cta.href}
            className="hidden whitespace-nowrap rounded-full bg-accent px-5 py-2.5 text-[13px] font-medium text-white shadow-[0_0_22px_rgba(229,9,20,0.45)] transition-colors hover:bg-accent-bright sm:flex"
          >
            {nav.cta.label}
          </Link>
        </nav>
      </header>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-2 bg-background/96 backdrop-blur-xl lg:hidden"
        >
          {nav.links.map((l, i) => (
            <Link
              key={i}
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
