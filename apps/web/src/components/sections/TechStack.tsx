"use client";

import { motion } from "framer-motion";
import type { SiteContent } from "@nesturelabs/content";
import { Reveal, RevealGroup, revealItem } from "@/components/ui/Reveal";
import { TechLogo } from "@/components/ui/TechLogo";

export function TechStack({ content }: { content: SiteContent }) {
  const intro = content.sections.techStack;
  return (
    <section id="stack" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 lg:px-20">
      <Reveal>
        <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.22em] text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#E50914]" />
          {intro.eyebrow}
        </div>
        <h2 className="mt-4 max-w-[20ch] font-heading text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[50px]">
          {intro.headline}
        </h2>
        {intro.subcopy && <p className="mt-4 max-w-[56ch] text-base leading-[1.7] text-muted">{intro.subcopy}</p>}
      </Reveal>
      <RevealGroup id="stack-grid" className="mt-14 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6" stagger={0.03}>
        {content.techStack.map((chip) => (
          <motion.div
            key={chip.label}
            data-mascot-card
            variants={revealItem}
            whileHover={{ y: -3 }}
            className="group flex flex-col items-start gap-2.5 rounded-[14px] border border-border bg-[#141417]/[.88] p-4 transition-colors hover:border-accent"
          >
            <div className="flex h-[34px] w-[34px] items-center justify-center rounded-lg border border-[#3A3A42] transition-colors group-hover:border-accent">
              <TechLogo label={chip.label} fallback={chip.short} className="h-[18px] w-[18px] text-muted transition-colors" />
            </div>
            <div className="font-heading text-[13.5px] font-semibold">{chip.label}</div>
            <div className="font-mono text-[9px] tracking-[0.14em] text-muted">{chip.category}</div>
          </motion.div>
        ))}
      </RevealGroup>
    </section>
  );
}
