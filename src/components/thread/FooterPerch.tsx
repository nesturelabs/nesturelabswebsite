"use client";

import { useEffect, useRef } from "react";
import { LogoMark } from "@/components/icons/LogoMark";
import { getLaneSnapshot, subscribeLane } from "@/lib/thread/laneStore";
import { footerHandoverFraction } from "@/lib/thread/footerHandover";

/**
 * The thread's resting perch: a static copy of the mark (never redrawn —
 * rule in CLAUDE.md), sat on the footer's own rule where the walking rig
 * hands over at the end of the scroll journey (SpiderRig fades out using
 * the same `footerHandoverFraction`, so the two can't disagree). Clicking
 * it climbs back to the top, same as the "CLICK THE SPIDER" footer copy.
 */
export function FooterPerch() {
  const btnRef = useRef<HTMLButtonElement>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const el = btnRef.current;
    if (!el) return;

    function placeX() {
      if (!el) return;
      el.style.left = `${getLaneSnapshot().LX - 20}px`;
    }
    placeX();
    const unsubscribeLane = subscribeLane(placeX);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return unsubscribeLane;
    }

    function update() {
      if (!el) return;
      el.style.opacity = String(footerHandoverFraction(window.scrollY));
    }
    function onScroll() {
      if (rafRef.current != null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        update();
      });
    }

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      unsubscribeLane();
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <button
      ref={btnRef}
      id="nl-footer-perch"
      type="button"
      aria-label="Climb back to the top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="absolute top-[-19px] z-[4] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0"
    >
      <LogoMark size={34} />
    </button>
  );
}
