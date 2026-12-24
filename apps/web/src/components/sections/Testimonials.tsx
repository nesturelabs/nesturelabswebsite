"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { TestimonialRecord, SectionIntro } from "@nesturelabs/content";
import { Reveal, RevealGroup, revealItem } from "@/components/ui/Reveal";

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5" aria-label={`${count} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 14 14" fill={i < count ? "#E50914" : "#333"} aria-hidden="true">
          <path d="M7 1l1.8 3.9 4.2.5-3.1 2.9.8 4.2L7 10.4 3.3 12.5l.8-4.2L1 5.4l4.2-.5Z" />
        </svg>
      ))}
    </div>
  );
}

export function Testimonials({ testimonials, intro }: { testimonials: TestimonialRecord[]; intro: SectionIntro }) {
  const [active, setActive] = useState(0);
  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 lg:px-20">
      <Reveal>
        <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.22em] text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#E50914]" />
          {intro.eyebrow}
        </div>
        <h2 className="mt-4 max-w-[22ch] font-heading text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[50px]">
          {intro.headline}
        </h2>
        {intro.subcopy && <p className="mt-4 max-w-[56ch] text-base leading-[1.7] text-muted">{intro.subcopy}</p>}
      </Reveal>
      <RevealGroup id="testimonials-grid" className="mt-20 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.08}>
        {testimonials.map((t, i) => (
          <motion.figure
            key={t.id}
            data-mascot-card
            variants={revealItem}
            onMouseEnter={() => setActive(i)}
            animate={{ y: active === i ? -6 : 0, borderColor: active === i ? "#E50914" : "#26262B" }}
            className="m-0 flex flex-col gap-4 rounded-[18px] border bg-[#141417]/[.88] p-6"
          >
            <div className="flex items-center gap-2.5">
              <Stars count={t.rating} />
              <span className="font-mono text-[9.5px] tracking-[0.14em] text-muted">GOOGLE REVIEW</span>
            </div>
            <blockquote className="m-0 text-[15px] leading-[1.65] text-foreground">&ldquo;{t.quote}&rdquo;</blockquote>
            <figcaption className="mt-auto flex items-center gap-3">
              <div
                aria-hidden
                className="flex h-[38px] w-[38px] flex-none items-center justify-center rounded-full border border-border bg-[#0E0E0F] font-heading text-[13px] font-semibold text-accent-bright"
              >
                {t.clientName.charAt(0)}
              </div>
              <div>
                <div className="text-[13.5px] font-medium">{t.clientName}</div>
                <div className="font-mono text-[9.5px] tracking-[0.14em] text-muted">
                  {t.role.toUpperCase()}, {t.company.toUpperCase()}
                </div>
              </div>
            </figcaption>
          </motion.figure>
        ))}
      </RevealGroup>
      <div className="mt-8 flex justify-center gap-2.5">
        {testimonials.map((t, i) => (
          <button
            key={t.id}
            type="button"
            aria-label={`Review ${i + 1}`}
            onClick={() => setActive(i)}
            className="flex h-11 w-11 items-center justify-center"
          >
            <span className={`h-[3px] w-[26px] rounded-full transition-colors ${active === i ? "bg-accent" : "bg-[#3A3A42]"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
