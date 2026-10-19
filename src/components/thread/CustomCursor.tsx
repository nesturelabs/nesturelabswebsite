"use client";

import { useEffect, useRef } from "react";

const TRAIL_LENGTH = 10;
const DOT_SIZE = 8;

/**
 * Replaces the native pointer with a small glowing dot and a short fading
 * trail, mirroring the cursor in design/Nesture Labs Home.dc.html. Fine
 * pointers only (mice/trackpads — never hijacks the cursor on touch), and
 * off entirely under prefers-reduced-motion. Purely cosmetic: it has no
 * opinion about the scroll journey or the spider rig.
 */
export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduced) return;

    document.documentElement.classList.add("nl-custom-cursor");
    const trail: [number, number][] = [];
    let rafId: number | null = null;

    function draw() {
      rafId = null;
      if (pathRef.current && trail.length > 1) {
        pathRef.current.setAttribute(
          "d",
          "M" + trail.map(([x, y]) => `${x.toFixed(0)} ${y.toFixed(0)}`).join("L")
        );
      }
    }

    function onMove(e: MouseEvent) {
      if (wrapRef.current && wrapRef.current.style.opacity !== "1") {
        wrapRef.current.style.opacity = "1";
      }
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${(e.clientX - DOT_SIZE / 2).toFixed(1)}px, ${(e.clientY - DOT_SIZE / 2).toFixed(1)}px)`;
      }
      trail.push([e.clientX, e.clientY]);
      if (trail.length > TRAIL_LENGTH) trail.shift();
      if (rafId == null) rafId = requestAnimationFrame(draw);
    }

    function onLeave() {
      if (wrapRef.current) wrapRef.current.style.opacity = "0";
    }

    window.addEventListener("mousemove", onMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);

    return () => {
      document.documentElement.classList.remove("nl-custom-cursor");
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      if (rafId != null) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[110] opacity-0 transition-opacity duration-300"
    >
      <svg className="fixed inset-0 h-full w-full overflow-visible">
        <path ref={pathRef} fill="none" stroke="#E50914" strokeWidth={1.2} strokeLinecap="round" opacity={0.55} />
      </svg>
      <div
        ref={dotRef}
        className="fixed top-0 left-0 h-2 w-2 rounded-full bg-brand-hover shadow-[0_0_12px_#E50914] will-change-transform"
      />
    </div>
  );
}
