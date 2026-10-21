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

  useEffect(() => {
    if (!inView || number === null) {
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
  }, [inView]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}
