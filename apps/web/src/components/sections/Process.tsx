"use client";

import { motion } from "framer-motion";
import type { SiteContent } from "@nesturelabs/content";
import { Reveal } from "@/components/ui/Reveal";

export function Process({ content }: { content: SiteContent }) {
  return (
    <section id="process" className="mx-auto max-w-[1440px] px-5 py-16 sm:px-10 lg:px-20">
      <Reveal>
        <div className="font-mono text-[10.5px] tracking-[0.22em] text-accent">HOW WE WORK</div>
        <h2 className="mt-4 max-w-[22ch] font-heading text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[50px]">
          Six steps, no surprises.
        </h2>
      </Reveal>
      <div className="relative mt-16 flex flex-col gap-6">
        <div aria-hidden className="absolute left-1/2 top-0 hidden h-full w-px -translate-x-1/2 bg-border md:block" />
        {content.process.map((step, i) => {
          const left = i % 2 === 0;
          return (
            <div key={step.title} className="grid grid-cols-1 items-center gap-4 md:grid-cols-[1fr_72px_1fr]">
              {left ? (
                <StepCard step={step} i={i} align="right" />
              ) : (
                <div className="hidden md:block" />
              )}
              <div className="flex justify-center">
                <motion.span
                  initial={{ scale: 0.8, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.4 }}
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-background font-mono text-xs text-muted shadow-[0_0_18px_rgba(229,9,20,0.0)] transition-shadow hover:border-accent hover:text-foreground hover:shadow-[0_0_18px_rgba(229,9,20,0.5)]"
                >
                  {String(i + 1).padStart(2, "0")}
                </motion.span>
              </div>
              {!left ? <StepCard step={step} i={i} align="left" /> : <div className="hidden md:block" />}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function StepCard({
  step,
  i,
  align,
}: {
  step: SiteContent["process"][number];
  i: number;
  align: "left" | "right";
}) {
  return (
    <motion.article
      initial={{ opacity: 0, x: align === "right" ? -26 : 26 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay: i * 0.03 }}
      className={`flex flex-col gap-2.5 rounded-[18px] border border-border bg-[#141417]/[.88] p-5 ${
        align === "right" ? "md:text-right" : "text-left"
      }`}
    >
      <h3 className="font-heading text-[18px] font-semibold tracking-[-0.02em]">{step.title}</h3>
      <p className="text-[13.5px] leading-[1.6] text-muted">{step.description}</p>
    </motion.article>
  );
}
