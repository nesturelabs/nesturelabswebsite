"use client";

import { motion } from "framer-motion";
import type { SiteContent } from "@nesturelabs/content";
import { Reveal, RevealGroup, revealItem } from "@/components/ui/Reveal";
import type { SectionHeading } from "@/components/sections/heading";
import { WhyIcon } from "@/components/ui/icons";

export function WhyUs({
  content,
  as: Heading = "h2",
}: {
  content: SiteContent;
  as?: SectionHeading;
}) {
  return (
    <section id="why" className="relative mx-auto max-w-[1440px] overflow-hidden px-5 py-20 sm:px-10 lg:px-20">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-10 -z-10 h-[460px] bg-[radial-gradient(50%_50%_at_50%_0%,rgba(139,0,0,0.16),rgba(5,5,5,0)_72%)]"
      />
      <Reveal>
        <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.22em] text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#E50914]" />
          WHY CHOOSE NESTURE LABS
        </div>
        <Heading className="mt-4 max-w-[24ch] font-heading text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[50px]">
          One team wired into every layer.
        </Heading>
        <p className="mt-4 max-w-[56ch] text-base leading-[1.7] text-muted">
          No handovers between agencies or freelancers — the people who design it are the people who ship and support
          it.
        </p>
      </Reveal>
      <RevealGroup id="why-cards" className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.06}>
        {content.whyCards.map((c, i) => (
          <motion.article
            key={c.title}
            data-mascot-card
            variants={revealItem}
            whileHover={{ y: -4 }}
            className="group relative flex flex-col gap-4 overflow-hidden rounded-[18px] border border-border bg-[#141417]/[.88] p-6 transition-colors hover:border-accent"
          >
            <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-background transition-all duration-300 group-hover:border-accent group-hover:shadow-[0_0_20px_rgba(229,9,20,0.4)]">
              <WhyIcon index={i} size={22} />
            </div>
            <div className="relative z-10">
              <h3 className="font-heading text-[17px] font-semibold tracking-[-0.02em]">{c.title}</h3>
              <p className="mt-2 text-[13.5px] leading-[1.6] text-muted">{c.description}</p>
            </div>
            <span
              aria-hidden
              className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-accent to-accent-bright transition-all duration-500 ease-out group-hover:w-full"
            />
          </motion.article>
        ))}
      </RevealGroup>
    </section>
  );
}
