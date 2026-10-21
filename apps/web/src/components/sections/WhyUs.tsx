"use client";

import { motion } from "framer-motion";
import type { SiteContent } from "@nesturelabs/content";
import { Reveal, RevealGroup, revealItem } from "@/components/ui/Reveal";

export function WhyUs({ content }: { content: SiteContent }) {
  return (
    <section id="why" className="mx-auto max-w-[1440px] px-5 py-16 sm:px-10 lg:px-20">
      <Reveal>
        <div className="font-mono text-[10.5px] tracking-[0.22em] text-accent">WHY CHOOSE NESTURE LABS</div>
        <h2 className="mt-4 max-w-[24ch] font-heading text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[50px]">
          One team wired into every layer.
        </h2>
      </Reveal>
      <RevealGroup className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.06}>
        {content.whyCards.map((c) => (
          <motion.article
            key={c.title}
            variants={revealItem}
            whileHover={{ x: 4 }}
            className="flex flex-col gap-3 rounded-r-[18px] border border-border border-l-2 border-l-[#3A3A42] bg-[#141417]/[.88] p-6 pl-[26px] transition-colors hover:border-l-accent"
          >
            <h3 className="font-heading text-[17px] font-semibold tracking-[-0.02em]">{c.title}</h3>
            <p className="text-[13.5px] leading-[1.6] text-muted">{c.description}</p>
          </motion.article>
        ))}
      </RevealGroup>
    </section>
  );
}
