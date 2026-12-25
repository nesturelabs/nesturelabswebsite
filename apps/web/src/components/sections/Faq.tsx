"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { FaqRecord, SectionIntro } from "@nesturelabs/content";
import { Reveal } from "@/components/ui/Reveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { faqLd } from "@/lib/structuredData";
import { useMascotSection } from "@/components/mascot/context/MascotContext";

export function Faq({ faqs, intro }: { faqs: FaqRecord[]; intro: SectionIntro }) {
  const [open, setOpen] = useState<string | null>(faqs[0]?.id ?? null);
  useMascotSection("faq", { openId: open });

  return (
    <section id="faq" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 lg:px-20">
      <JsonLd data={faqLd(faqs)} />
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
      <div className="mx-auto mt-10 flex max-w-[900px] flex-col gap-2.5">
        {faqs.map((f) => {
          const isOpen = open === f.id;
          return (
            <div
              key={f.id}
              data-faq-row={f.id}
              className={`rounded-[14px] border bg-[#141417]/[.88] transition-colors ${isOpen ? "border-accent" : "border-border"}`}
            >
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : f.id)}
                className="flex min-h-[60px] w-full items-center justify-between gap-5 px-5 py-3.5 text-left"
                aria-expanded={isOpen}
              >
                <span className="font-heading text-[16.5px] font-semibold tracking-[-0.01em]">{f.question}</span>
                <span
                  className={`h-2.5 w-2.5 flex-none rounded-sm border transition-transform ${
                    isOpen ? "rotate-45 border-accent bg-accent" : "border-muted"
                  }`}
                />
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }}
                    className="overflow-hidden"
                  >
                    <p className="px-5 pb-5 text-sm leading-[1.7] text-muted">{f.answer}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}
