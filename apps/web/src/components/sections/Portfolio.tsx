"use client";

import { useState } from "react";
import { LocalLink as Link } from "@/components/ui/LocalLink";
import { CoverImage } from "@/components/ui/CoverImage";
import { motion, AnimatePresence } from "framer-motion";
import type { ProjectRecord, SectionIntro } from "@nesturelabs/content";
// Straight from its file: the package index would pull the default content and zod into the browser bundle.
import { slugify } from "@nesturelabs/content/src/slug";
import { Reveal } from "@/components/ui/Reveal";
import { CategoryArt } from "@/components/ui/CategoryArt";
import type { SectionHeading } from "@/components/sections/heading";
import { useMascotSection } from "@/components/mascot/context/MascotContext";

const FILTERS = [
  { key: "all", label: "ALL" },
  { key: "web", label: "WEB" },
  { key: "mobile", label: "MOBILE" },
  { key: "ai", label: "AI" },
  { key: "cloud", label: "CLOUD" },
];

export function Portfolio({
  projects,
  intro,
  as: Heading = "h2",
}: {
  projects: ProjectRecord[];
  intro: SectionIntro;
  as?: SectionHeading;
}) {
  const [filter, setFilter] = useState("all");
  const visible = filter === "all" ? projects : projects.filter((p) => p.category === filter);
  useMascotSection("portfolio", { filter, count: visible.length });

  return (
    <section id="portfolio" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 lg:px-20">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-10">
          <div>
            <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.22em] text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#E50914]" />
              {intro.eyebrow}
            </div>
            <Heading className="mt-4 max-w-[20ch] font-heading text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[50px]">
              {intro.headline}
            </Heading>
            {intro.subcopy && <p className="mt-4 max-w-[56ch] text-base leading-[1.7] text-muted">{intro.subcopy}</p>}
          </div>
          {/* As the h1 this is already the /portfolio page, so the link would go nowhere. */}
          {Heading !== "h1" && (
            <Link href="/portfolio" className="whitespace-nowrap text-sm text-accent hover:text-accent-bright">
              View all work →
            </Link>
          )}
        </div>
      </Reveal>

      <div className="mt-8 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`min-h-11 rounded-full border px-[18px] font-mono text-[11px] tracking-[0.12em] transition-colors ${
              filter === f.key
                ? "border-accent bg-accent/10 text-foreground"
                : "border-border text-muted hover:text-foreground"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <motion.div id="portfolio-grid" layout className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {visible.map((p) => (
            <motion.article
              key={p.id}
              data-mascot-card
              layout
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              whileHover={{ y: -6 }}
              transition={{ duration: 0.35 }}
              className="relative flex flex-col gap-3.5 rounded-[18px] border border-border bg-[#141417]/[.88] p-4 transition-colors hover:border-accent"
            >
              <div className="relative flex aspect-[16/10] items-end overflow-hidden rounded-xl border border-border bg-[#0E0E0F] p-3">
                {p.imageUrl ? (
                  <CoverImage src={p.imageUrl} alt={p.title} />
                ) : (
                  <CategoryArt category={p.category} className="absolute inset-0" />
                )}
                <span className="relative z-10 font-mono text-[9.5px] tracking-[0.14em] text-muted">
                  {p.title.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2.5">
                <h3 className="font-heading text-[18px] font-semibold tracking-[-0.02em]">
                  {/* The ::after stretches this link over the whole card, so the card is one click target. */}
                  <Link href={`/portfolio/${slugify(p.title)}`} className="after:absolute after:inset-0 after:rounded-[18px]">
                    {p.title}
                  </Link>
                </h3>
                <span className="whitespace-nowrap font-mono text-[9.5px] text-muted">{p.sector}</span>
              </div>
              <p className="text-[13px] leading-[1.55] text-muted">{p.summary}</p>
              {p.result && (
                <div className="w-fit rounded-md border border-border px-2 py-1 font-mono text-[10px] text-accent">
                  {p.result}
                </div>
              )}
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
      {visible.length === 0 && (
        <p className="mt-10 text-sm text-muted">No projects in this category yet — check back soon.</p>
      )}
    </section>
  );
}
