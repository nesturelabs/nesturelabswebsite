"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ServiceIcon } from "@/components/ui/icons";
import { RevealGroup, revealItem } from "@/components/ui/Reveal";
import type { SiteContent } from "@nesturelabs/content";

export function ServicesGrid({ services }: { services: SiteContent["services"] }) {
  return (
    <RevealGroup className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" stagger={0.06}>
      {services.map((s) => (
        <motion.article
          key={s.index}
          variants={revealItem}
          className="flex flex-col gap-2.5 rounded-[18px] border border-border bg-[#141417]/[.88] p-5 backdrop-blur-xl transition-colors hover:border-accent"
        >
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] tracking-[0.16em] text-muted">{s.index}</span>
            <ServiceIcon icon={s.icon} size={22} />
          </div>
          <div className="font-mono text-[10px] text-muted">{s.problem} →</div>
          <h3 className="font-heading text-[18px] font-semibold tracking-[-0.02em]">{s.title}</h3>
          <p className="text-[13px] leading-[1.55] text-muted">{s.description}</p>
          <ul className="flex flex-col gap-1.5 pl-4 text-[12.5px] leading-[1.5] text-muted">
            {s.bullets.map((b) => (
              <li key={b} className="list-disc">
                {b}
              </li>
            ))}
          </ul>
          <Link href="#cta" className="mt-auto text-[12.5px] text-accent hover:text-accent-bright">
            Learn more →
          </Link>
        </motion.article>
      ))}
      <motion.article
        variants={revealItem}
        className="flex flex-col justify-center gap-3.5 rounded-[18px] border border-dashed border-[#3A3A42] bg-[#0E0E0F]/50 p-5"
      >
        <h3 className="font-heading text-[18px] font-semibold tracking-[-0.02em]">Not sure which you need?</h3>
        <p className="text-[13px] leading-[1.55] text-muted">
          Tell us the problem and we will tell you the shortest route to fixing it.
        </p>
        <Link
          href="#cta"
          className="flex min-h-[46px] items-center justify-center rounded-full bg-accent px-5 text-[13.5px] font-medium text-white shadow-[0_0_24px_rgba(229,9,20,0.45)] hover:bg-accent-bright"
        >
          Get Started Today
        </Link>
      </motion.article>
    </RevealGroup>
  );
}
