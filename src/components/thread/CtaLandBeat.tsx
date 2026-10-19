"use client";

import { useEffect, useRef } from "react";
import { sectionProgress, seg, easeOutCubic } from "@/lib/thread/sectionProgress";

/**
 * The thread's landing beat: a ripple directly under the CTA card as the
 * playhead reaches it, then the card's own buttons and badges stagger in.
 * Mirrors scene 12 ("cta — land, ripple, buttons and badges") in
 * design/Nesture Labs Home v2.dc.html. The card itself stays visible by
 * default (its copy is load-bearing, not an animation flourish) — only the
 * ripple and the staggered buttons/badges are JS-driven.
 */
export function CtaLandBeat({ sectionId, btnCount, badgeCount }: { sectionId: string; btnCount: number; badgeCount: number }) {
  const rippleRef = useRef<SVGCircleElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    function btns(): HTMLElement[] {
      const out: HTMLElement[] = [];
      for (let i = 0; i < btnCount; i++) {
        const el = document.getElementById(`nl-cta-btn-${i}`);
        if (el) out.push(el);
      }
      return out;
    }
    function badges(): HTMLElement[] {
      const out: HTMLElement[] = [];
      for (let i = 0; i < badgeCount; i++) {
        const el = document.getElementById(`nl-cta-badge-${i}`);
        if (el) out.push(el);
      }
      return out;
    }

    function rebuild() {
      const section = document.getElementById(sectionId);
      const svg = svgRef.current;
      if (!section || !svg) return;
      const secRect = section.getBoundingClientRect();
      svg.setAttribute("width", String(secRect.width));
      svg.setAttribute("height", String(secRect.height));
      svg.setAttribute("viewBox", `0 0 ${Math.max(1, secRect.width)} ${Math.max(1, secRect.height)}`);
      const card = document.getElementById("nl-cta-card");
      if (card) {
        const r = card.getBoundingClientRect();
        const cx = r.left - secRect.left + r.width / 2;
        const cy = r.bottom - secRect.top + 40;
        rippleRef.current?.setAttribute("cx", cx.toFixed(1));
        rippleRef.current?.setAttribute("cy", cy.toFixed(1));
      }
      update();
    }

    function update() {
      const section = document.getElementById(sectionId);
      if (!section) return;
      const p = sectionProgress(section);
      const landed = seg(p, 0.08, 0.3);
      rippleRef.current?.setAttribute("r", String(10 + landed * 120));
      rippleRef.current?.setAttribute("opacity", landed > 0.02 ? String((1 - landed) * 0.7) : "0");

      btns().forEach((b, i) => {
        const t = easeOutCubic(seg(p, 0.3 + i * 0.12, 0.6 + i * 0.12));
        b.style.opacity = String(t);
      });
      badges().forEach((b, i) => {
        const t = easeOutCubic(seg(p, 0.42 + i * 0.09, 0.72 + i * 0.09));
        b.style.opacity = String(t);
      });
    }

    function onScroll() {
      if (rafRef.current != null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        update();
      });
    }

    btns().forEach((b) => (b.style.opacity = "0"));
    badges().forEach((b) => (b.style.opacity = "0"));

    const t = setTimeout(rebuild, 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", rebuild, { passive: true });
    const section = document.getElementById(sectionId);
    const ro = new ResizeObserver(rebuild);
    if (section) ro.observe(section);

    return () => {
      clearTimeout(t);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", rebuild);
      ro.disconnect();
      btns().forEach((b) => (b.style.opacity = ""));
      badges().forEach((b) => (b.style.opacity = ""));
    };
  }, [sectionId, btnCount, badgeCount]);

  return (
    <svg ref={svgRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-visible">
      <circle ref={rippleRef} r={10} fill="none" stroke="#FF2323" strokeWidth={1.4} opacity={0} />
    </svg>
  );
}
