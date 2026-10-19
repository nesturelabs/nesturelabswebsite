"use client";

import { useEffect, useRef } from "react";
import { getLaneSnapshot } from "@/lib/thread/laneStore";
import { sectionProgress, rowsOf, seg, easeOutCubic } from "@/lib/thread/sectionProgress";

/**
 * The lane wire taps out to each item's top edge, row-aware (so it can
 * never cross a card in a row above it — grids wrap, a hub-to-card line
 * cannot), then the item lights up / settles in. Reused across every
 * section whose content is a reveal grid rather than a one-off beat: hero
 * pillars, trusted stats, results tiles, tech chips, testimonial cards,
 * FAQ rows. Mirrors `railPaths()` + the per-section tick blocks in
 * design/Nesture Labs Home v2.dc.html.
 */
export function RailBeat({
  sectionId,
  itemIdPrefix,
  itemCount,
  reveal = true,
  anchorPad = 44,
  highlight = true,
  variant = "fade-up",
}: {
  sectionId: string;
  itemIdPrefix: string;
  itemCount: number;
  reveal?: boolean;
  anchorPad?: number;
  highlight?: boolean;
  /** 'fade-up': opacity+translateY reveal, full border highlight (default).
   *  'slide-x': content stays visible throughout; only a left-border glow
   *  and a small translateX nudge react to the branch reaching the card
   *  (WhyUs's left-rule cards, which are never hidden). */
  variant?: "fade-up" | "slide-x";
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRefs = useRef<Array<SVGPathElement | null>>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const section = document.getElementById(sectionId);
    if (!section) return;

    function items(): HTMLElement[] {
      const out: HTMLElement[] = [];
      for (let i = 0; i < itemCount; i++) {
        const el = document.getElementById(`${itemIdPrefix}-${i}`);
        if (el) out.push(el);
      }
      return out;
    }

    function rebuild() {
      const sec = document.getElementById(sectionId);
      const svg = svgRef.current;
      if (!sec || !svg) return;
      const secRect = sec.getBoundingClientRect();
      svg.setAttribute("width", String(secRect.width));
      svg.setAttribute("height", String(secRect.height));
      svg.setAttribute("viewBox", `0 0 ${Math.max(1, secRect.width)} ${Math.max(1, secRect.height)}`);

      const els = items();
      const boxes = els.map((el) => {
        const r = el.getBoundingClientRect();
        return {
          top: r.top - secRect.top,
          bottom: r.bottom - secRect.top,
          cx: r.left - secRect.left + r.width / 2,
          el,
        };
      });
      const rows = rowsOf(boxes);
      const LX = getLaneSnapshot().LX;

      const rowBounds = boxes.map((b) => {
        const rowIdx = rows.findIndex((r) => r.items.includes(b));
        let ry: number;
        if (rowIdx === 0) {
          ry = b.top - anchorPad;
        } else {
          const prevBottom = rows[rowIdx - 1].bottom;
          ry = Math.max(prevBottom + 4, Math.min(b.top - 4, (prevBottom + b.top) / 2));
        }
        return { ry, cx: b.cx, top: b.top };
      });

      boxes.forEach((b, i) => {
        const el = pathRefs.current[i];
        if (!el) return;
        const r = rowBounds[i];
        const stop = b.top - 8;
        const d = `M${LX} ${r.ry.toFixed(1)}L${r.cx.toFixed(1)} ${r.ry.toFixed(1)}L${r.cx.toFixed(1)} ${stop.toFixed(1)}`;
        el.setAttribute("d", d);
        const L = el.getTotalLength();
        el.setAttribute("stroke-dasharray", String(L));
        el.setAttribute("stroke-dashoffset", String(L));
      });

      update();
    }

    function update() {
      const sec = document.getElementById(sectionId);
      if (!sec) return;
      const p = sectionProgress(sec);
      const els = items();
      const n = Math.max(1, els.length);

      els.forEach((el, i) => {
        const startP = 0.08 + (i / n) * 0.72;
        const endP = startP + 0.9 / n + 0.06;
        const t = easeOutCubic(seg(p, startP, endP));

        const pathEl = pathRefs.current[i];
        if (pathEl) {
          const L = pathEl.getTotalLength();
          pathEl.setAttribute("stroke-dashoffset", String(L * (1 - t)));
        }
        if (variant === "slide-x") {
          el.style.borderLeftColor = t > 0.92 ? "#E50914" : "";
          el.style.transform = t > 0.92 ? "translateX(4px)" : "";
        } else if (reveal) {
          el.style.opacity = String(t);
          // Empty string (not translateY(0px)) once settled, so the card's
          // own hover transform classes regain control instead of being
          // permanently shadowed by this inline style.
          el.style.transform = t >= 0.999 ? "" : `translateY(${((1 - t) * 22).toFixed(1)}px)`;
        } else if (highlight) {
          el.style.transform = t > 0.92 ? "translateY(-3px)" : "";
        }
        if (highlight && variant !== "slide-x") {
          el.style.borderColor = t > 0.92 ? "#E50914" : "";
        }
      });
    }

    function onScroll() {
      if (rafRef.current != null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        update();
      });
    }

    if (reveal && variant !== "slide-x") {
      items().forEach((el) => {
        el.style.opacity = "0";
        el.style.transform = "translateY(22px)";
      });
    }

    const t = setTimeout(rebuild, 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", rebuild, { passive: true });
    const ro = new ResizeObserver(rebuild);
    ro.observe(section);

    return () => {
      clearTimeout(t);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", rebuild);
      ro.disconnect();
      items().forEach((el) => {
        el.style.opacity = "";
        el.style.transform = "";
        el.style.borderColor = "";
        el.style.borderLeftColor = "";
      });
    };
  }, [sectionId, itemIdPrefix, itemCount, reveal, anchorPad, highlight, variant]);

  return (
    <svg
      ref={svgRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[1] overflow-visible"
    >
      {Array.from({ length: itemCount }, (_, i) => (
        <path
          key={i}
          ref={(el) => {
            pathRefs.current[i] = el;
          }}
          fill="none"
          stroke="#FF2323"
          strokeWidth={0.9}
          opacity={0.7}
        />
      ))}
    </svg>
  );
}
