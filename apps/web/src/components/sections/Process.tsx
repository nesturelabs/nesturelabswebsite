"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import type { SiteContent } from "@nesturelabs/content";
import { Reveal } from "@/components/ui/Reveal";
import { ProcessIcon } from "@/components/ui/icons";

export function Process({ content }: { content: SiteContent }) {
  const railRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ["start 0.85", "end 0.35"],
  });
  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section id="process" className="relative mx-auto max-w-[1440px] overflow-hidden px-5 py-20 sm:px-10 lg:px-20">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[520px] bg-[radial-gradient(55%_50%_at_50%_0%,rgba(139,0,0,0.16),rgba(5,5,5,0)_72%)]"
      />
      <Reveal>
        <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.22em] text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#E50914]" />
          HOW WE WORK
        </div>
        <h2 className="mt-4 max-w-[22ch] font-heading text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[50px]">
          Six steps, no surprises.
        </h2>
        <p className="mt-4 max-w-[56ch] text-base leading-[1.7] text-muted">
          Every engagement runs the same rail end to end, so you always know what is happening and what comes next.
        </p>
      </Reveal>

      <div id="process-steps" ref={railRef} className="relative mt-20 flex flex-col gap-8 md:gap-6">
        <div aria-hidden className="absolute left-1/2 top-0 hidden h-full w-px -translate-x-1/2 bg-border md:block">
          <motion.div
            style={{ height: lineHeight }}
            className="w-full bg-gradient-to-b from-accent via-accent-bright to-accent/30 shadow-[0_0_14px_rgba(229,9,20,0.65)]"
          />
        </div>
        {content.process.map((step, i) => {
          const left = i % 2 === 0;
          return (
            <div key={step.title} className="grid grid-cols-1 items-center gap-5 md:grid-cols-[1fr_76px_1fr]">
              {left ? <StepCard step={step} i={i} align="right" /> : <div className="hidden md:block" />}
              <div className="flex justify-center">
                <StepNode i={i} />
              </div>
              {!left ? <StepCard step={step} i={i} align="left" /> : <div className="hidden md:block" />}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function StepNode({ i }: { i: number }) {
  return (
    <motion.div
      initial={{ scale: 0.7, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
      data-mascot="process-node"
      className="group relative flex flex-col items-center gap-2"
    >
      <div data-mascot-node className="relative flex h-14 w-14 items-center justify-center rounded-full border border-border bg-background shadow-[0_0_0_0_rgba(229,9,20,0)] transition-all duration-300 group-hover:border-accent group-hover:shadow-[0_0_22px_rgba(229,9,20,0.45)]">
        <span className="absolute inset-0 animate-ping rounded-full border border-accent/30 opacity-0 group-hover:opacity-100" />
        <ProcessIcon index={i} size={20} className="relative z-10" />
      </div>
    </motion.div>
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
      data-mascot-step
      initial={{ opacity: 0, x: align === "right" ? -30 : 30 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, delay: i * 0.04, ease: [0.2, 0.8, 0.2, 1] }}
      whileHover={{ y: -4 }}
      className={`group relative overflow-hidden rounded-[20px] border border-border bg-[#141417]/[.88] p-6 backdrop-blur-xl transition-colors hover:border-accent ${
        align === "right" ? "md:text-right" : "text-left"
      }`}
    >
      <h3 className="relative z-10 font-heading text-[19px] font-semibold tracking-[-0.02em]">{step.title}</h3>
      <p className="relative z-10 mt-2 text-[13.5px] leading-[1.6] text-muted">{step.description}</p>
      <span
        aria-hidden
        className={`pointer-events-none absolute bottom-0 h-px w-0 bg-gradient-to-r from-accent to-transparent transition-all duration-500 group-hover:w-full ${
          align === "right" ? "right-0 from-transparent to-accent" : "left-0"
        }`}
      />
    </motion.article>
  );
}
