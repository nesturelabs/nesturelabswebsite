import Link from "next/link";
import type { SiteContent } from "@nesturelabs/content";
import { TypingWord } from "@/components/ui/TypingWord";
import { Reveal } from "@/components/ui/Reveal";
import { PillarsGrid } from "@/components/sections/PillarsGrid";

export function Hero({ content }: { content: SiteContent }) {
  const { hero, pillars } = content;
  return (
    <section id="hero" className="relative mx-auto max-w-[1440px] px-5 pb-20 pt-[150px] sm:px-10 sm:pt-[186px] lg:px-20">
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 -z-10 h-[620px] bg-[radial-gradient(60%_55%_at_72%_30%,rgba(139,0,0,0.22),rgba(5,5,5,0)_70%)]"
      />
      <Reveal>
        <div className="flex w-fit items-center gap-2.5 rounded-full border border-border bg-[#0E0E0F]/60 px-4 py-2 font-mono text-[10.5px] tracking-[0.2em] text-muted backdrop-blur-xl">
          <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#E50914]" />
          {hero.eyebrow}
        </div>
      </Reveal>
      <Reveal delay={0.08}>
        <h1 className="mt-6 max-w-[19ch] font-heading text-[46px] font-bold leading-[0.98] tracking-[-0.035em] sm:text-[64px] lg:text-[92px]">
          {hero.headline} <TypingWord words={hero.typedWords} />
        </h1>
      </Reveal>
      <Reveal delay={0.16}>
        <p className="mt-6 max-w-[52ch] text-[17px] leading-[1.65] text-muted">{hero.subcopy}</p>
      </Reveal>
      <Reveal delay={0.24}>
        <div className="mt-9 flex flex-wrap gap-3.5">
          <Link
            href="#cta"
            className="flex min-h-[52px] items-center gap-2.5 rounded-full bg-accent px-7 text-[14.5px] font-medium text-white shadow-[0_0_34px_rgba(229,9,20,0.5)] transition-all hover:-translate-y-0.5 hover:bg-accent-bright"
          >
            {hero.primaryCta} →
          </Link>
          <Link
            href="#portfolio"
            className="flex min-h-[52px] items-center gap-2.5 rounded-full border border-border bg-[#141417]/90 px-6 text-[14.5px] font-medium backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-accent"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#E50914" strokeWidth={1.4} aria-hidden="true">
              <circle cx="8" cy="8" r="6.4" />
              <path d="M6.4 5.2 10.8 8l-4.4 2.8Z" fill="#E50914" stroke="none" />
            </svg>
            {hero.secondaryCta}
          </Link>
        </div>
      </Reveal>
      <PillarsGrid pillars={pillars} />
    </section>
  );
}
