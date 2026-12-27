"use client";

import { LocalLink as Link } from "@/components/ui/LocalLink";
import { motion } from "framer-motion";
import { ServiceIcon } from "@/components/ui/icons";
import { RevealGroup, revealItem } from "@/components/ui/Reveal";
import { serviceSlug } from "@nesturelabs/content";
import type { SiteContent } from "@nesturelabs/content";

export function ServicesGrid({ services }: { services: SiteContent["services"] }) {
  return (
    <RevealGroup className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4" stagger={0.06}>
      {services.map((s) => (
        <motion.article
          key={s.index}
          data-mascot-card
          data-service-index={s.index}
          data-mascot-problem={s.problem}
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
          <div className="flex flex-wrap gap-1.5">
            {s.bullets.map((b) => (
              <span
                key={b}
                className="rounded-md border border-border px-2 py-1 font-mono text-[10px] text-muted"
              >
                {b}
              </span>
            ))}
          </div>
          <Link href={`/services/${serviceSlug(s)}`} className="mt-auto text-[12.5px] text-accent hover:text-accent-bright">
            Learn more →
          </Link>
        </motion.article>
      ))}
    </RevealGroup>
  );
}
