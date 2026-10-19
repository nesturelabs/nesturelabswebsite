"use client";

import { useEffect, useRef } from "react";

/**
 * The centre-gutter spine of the process timeline: a vertical thread
 * through each step's node, which lights (ring pulse + card slide-in) the
 * instant the scroll playhead (scrollY + viewport/2 — the same quantity
 * the spider's own position is derived from, see SpiderRig) reaches it.
 * Mirrors scene 6 of design/Nesture Labs Home v2.dc.html ("process rappel").
 */
export function ProcessSpine({ sectionId, stepCount }: { sectionId: string; stepCount: number }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const spineRef = useRef<SVGPathElement>(null);
  const ringRefs = useRef<Array<SVGCircleElement | null>>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    function nodes(): HTMLElement[] {
      const out: HTMLElement[] = [];
      for (let i = 0; i < stepCount; i++) {
        const el = document.getElementById(`nl-proc-node-${i}`);
        if (el) out.push(el);
      }
      return out;
    }
    function cards(): HTMLElement[] {
      const out: HTMLElement[] = [];
      for (let i = 0; i < stepCount; i++) {
        const el = document.getElementById(`nl-proc-card-${i}`);
        if (el) out.push(el);
      }
      return out;
    }

    const lastPassed: boolean[] = new Array(stepCount).fill(false);
    const litAt: number[] = new Array(stepCount).fill(0);

    function rebuild() {
      const section = document.getElementById(sectionId);
      const svg = svgRef.current;
      if (!section || !svg) return;
      const secRect = section.getBoundingClientRect();
      svg.setAttribute("width", String(secRect.width));
      svg.setAttribute("height", String(secRect.height));
      svg.setAttribute("viewBox", `0 0 ${Math.max(1, secRect.width)} ${Math.max(1, secRect.height)}`);

      const ns = nodes();
      if (!ns.length) return;
      const pts = ns.map((n) => {
        const r = n.getBoundingClientRect();
        return { x: r.left - secRect.left + r.width / 2, y: r.top - secRect.top + r.height / 2 };
      });
      const spineX = pts[0].x;
      const top = pts[0].y - 40;
      const bottom = pts[pts.length - 1].y + 30;
      if (spineRef.current) {
        const d = `M${spineX.toFixed(1)} ${top.toFixed(1)}L${spineX.toFixed(1)} ${bottom.toFixed(1)}`;
        spineRef.current.setAttribute("d", d);
        const L = spineRef.current.getTotalLength();
        spineRef.current.setAttribute("stroke-dasharray", String(L));
        spineRef.current.setAttribute("stroke-dashoffset", String(L));
      }
      ringRefs.current.forEach((ring, i) => {
        if (!ring || !pts[i]) return;
        ring.setAttribute("cx", pts[i].x.toFixed(1));
        ring.setAttribute("cy", pts[i].y.toFixed(1));
      });

      update();
    }

    function update() {
      const section = document.getElementById(sectionId);
      if (!section) return;
      const ns = nodes();
      const cs = cards();
      const playY = window.scrollY + window.innerHeight * 0.5;
      const now = performance.now();

      let lastPassIdx = -1;
      ns.forEach((node, i) => {
        const r = node.getBoundingClientRect();
        const nodeDocY = r.top + window.scrollY + r.height / 2;
        const passed = playY >= nodeDocY - 4;
        if (passed) lastPassIdx = i;
        if (passed && !lastPassed[i]) litAt[i] = now;
        lastPassed[i] = passed;

        node.style.borderColor = passed ? "#E50914" : "";
        node.style.color = passed ? "#F5F5F5" : "";
        node.style.boxShadow = passed ? "0 0 18px rgba(229,9,20,0.5)" : "";

        const card = cs[i];
        if (card) {
          card.style.opacity = passed ? "1" : "0";
          const leftCard = i % 2 === 0;
          card.style.transform = passed ? "none" : `translateX(${leftCard ? -26 : 26}px)`;
        }

        const ring = ringRefs.current[i];
        if (ring) {
          const tau = passed ? (now - litAt[i]) / 500 : Infinity;
          const show = passed && tau < 1;
          ring.setAttribute("opacity", show ? String((1 - tau) * 0.6) : "0");
          ring.setAttribute("r", String(26 + Math.min(1, tau) * 22));
        }
      });

      if (spineRef.current && lastPassIdx >= 0) {
        const L = spineRef.current.getTotalLength();
        const pts = ns.map((n) => {
          const r = n.getBoundingClientRect();
          return r.top - section.getBoundingClientRect().top + r.height / 2;
        });
        const spineTop = pts[0] - 40;
        const reach = pts[lastPassIdx] - spineTop + 4;
        const frac = Math.max(0, Math.min(1, reach / Math.max(1, L)));
        spineRef.current.setAttribute("stroke-dashoffset", String(L * (1 - frac)));
      }
    }

    function onScroll() {
      if (rafRef.current != null) return;
      rafRef.current = requestAnimationFrame(() => {
        rafRef.current = null;
        update();
      });
    }

    cards().forEach((card, i) => {
      card.style.opacity = "0";
      card.style.transform = `translateX(${i % 2 === 0 ? -26 : 26}px)`;
    });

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
      nodes().forEach((n) => {
        n.style.borderColor = "";
        n.style.color = "";
        n.style.boxShadow = "";
      });
      cards().forEach((c) => {
        c.style.opacity = "";
        c.style.transform = "";
      });
    };
  }, [sectionId, stepCount]);

  return (
    <svg ref={svgRef} aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-visible">
      <path ref={spineRef} fill="none" stroke="#FF2323" strokeWidth={1.1} opacity={0.85} />
      {Array.from({ length: stepCount }, (_, i) => (
        <circle
          key={i}
          ref={(el) => {
            ringRefs.current[i] = el;
          }}
          r={26}
          fill="none"
          stroke="#FF2323"
          strokeWidth={1}
          opacity={0}
        />
      ))}
    </svg>
  );
}
