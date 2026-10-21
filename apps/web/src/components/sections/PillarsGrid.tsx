"use client";

import { motion } from "framer-motion";
import { ServiceIcon } from "@/components/ui/icons";
import { RevealGroup, revealItem } from "@/components/ui/Reveal";
import type { SiteContent } from "@nesturelabs/content";

export function PillarsGrid({ pillars }: { pillars: SiteContent["pillars"] }) {
  return (
    <RevealGroup className="mt-[76px] grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" stagger={0.08}>
      {pillars.map((p) => (
        <motion.article
          key={p.title}
          variants={revealItem}
          className="flex flex-col gap-3 rounded-[18px] border border-border bg-[#141417]/[.88] p-5 backdrop-blur-xl transition-all hover:-translate-y-1 hover:border-accent"
        >
          <ServiceIcon icon={p.icon} />
          <h3 className="font-heading text-[16.5px] font-semibold tracking-[-0.02em]">{p.title}</h3>
          <p className="text-[13px] leading-[1.55] text-muted">{p.description}</p>
        </motion.article>
      ))}
    </RevealGroup>
  );
}
