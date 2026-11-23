"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

/** Parses "60+", "98%", "6" into { prefix, number, suffix } for count-up animation. */
function parseValue(raw: string) {
  const match = raw.match(/^([^\d]*)([\d.]+)(.*)$/);
  if (!match) return { prefix: "", number: null as number | null, suffix: raw };
  const [, prefix, numStr, suffix] = match;
  return { prefix, number: parseFloat(numStr), suffix };
}

export function Counter({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [display, setDisplay] = useState<string>("0");
  const { prefix, number, suffix } = parseValue(value);

  // `lit` tracks the nearest `[data-mascot-card]` ancestor's power-trace state:
  // null when there isn't one (this Counter isn't on a trace-wired card),
  // false until the trace reaches it, true once `data-mascot-lit="1"` lands.
  // The overlay writes that attribute straight to the DOM outside React, so
  // a MutationObserver is the only reliable way to notice it here.
  const [lit, setLit] = useState<boolean | null>(null);
  useEffect(() => {
    const card = ref.current?.closest<HTMLElement>("[data-mascot-card]");
    if (!card) {
      setLit(null);
      return;
    }
    const check = () => setLit(card.dataset.mascotLit === "1");
    check();
    const observer = new MutationObserver(check);
    observer.observe(card, { attributes: true, attributeFilter: ["data-mascot-lit"] });
    return () => observer.disconnect();
  }, []);

  // Safety net: if a card never lights (reduced motion, the overlay failing
  // to mount), still count up a moment after it scrolls into view instead of
  // sitting at 0 forever.
  const [fallbackReady, setFallbackReady] = useState(false);
  useEffect(() => {
    if (lit !== false || !inView) return;
    const t = setTimeout(() => setFallbackReady(true), 1200);
    return () => clearTimeout(t);
  }, [lit, inView]);

  const trigger = inView && (lit !== false || fallbackReady);

  useEffect(() => {
    if (!trigger || number === null) {
      if (number === null) setDisplay(value);
      return;
    }
    const duration = 1100;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = number * eased;
      const rounded = Number.isInteger(number) ? Math.round(current) : Math.round(current * 10) / 10;
      setDisplay(`${prefix}${rounded}${suffix}`);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trigger]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}
