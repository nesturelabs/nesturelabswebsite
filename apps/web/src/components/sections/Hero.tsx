import Link from "next/link";
import type { SiteContent } from "@nesturelabs/content";
import { Reveal } from "@/components/ui/Reveal";
import { TypingWord } from "@/components/ui/TypingWord";
import { PillarsGrid } from "@/components/sections/PillarsGrid";

export function Hero({ content }: { content: SiteContent }) {
  const { hero, pillars } = content;
  return (
    <section id="hero" className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_45%_at_80%_20%,rgba(139,0,0,0.26),rgba(5,5,5,0)_70%)] lg:bg-[radial-gradient(55%_55%_at_76%_42%,rgba(139,0,0,0.24),rgba(5,5,5,0)_70%)]"
      />

      <div className="relative mx-auto w-full max-w-[1440px] px-5 pb-12 pt-[84px] sm:px-10 sm:pb-14 sm:pt-[104px] lg:px-20 lg:pt-[132px]">
        <div className="grid items-center lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-x-12">
          {/* Where the spider settles: a band above the copy on small screens, the right column on desktop.
              Rendered by the page-wide MascotOverlay, not locally — this is just a reserved slot. */}
          <div
            data-hero-spider-anchor
            aria-hidden
            className="h-[168px] w-[58%] justify-self-end sm:h-[210px] sm:w-[46%] lg:order-last lg:h-[min(440px,52svh)] lg:w-full"
          />

          <div className="min-w-0">
            <Reveal>
              <div className="flex w-fit max-w-full items-center gap-2.5 rounded-full border border-border bg-[#0E0E0F]/60 px-4 py-2 font-mono text-[9.5px] leading-[1.5] tracking-[0.12em] text-muted backdrop-blur-xl sm:text-[10.5px] sm:tracking-[0.2em]">
                <span className="h-1.5 w-1.5 flex-none rounded-full bg-accent shadow-[0_0_10px_#E50914]" />
                <span>{hero.eyebrow}</span>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <h1 className="mt-5 max-w-[16ch] text-balance font-heading text-[clamp(36px,10vw,48px)] font-bold leading-[1.02] tracking-[-0.03em] sm:mt-6 sm:text-[62px] sm:leading-[0.98] sm:tracking-[-0.035em] lg:text-[clamp(56px,5.4vw,92px)]">
                {hero.headline}{" "}
                <TypingWord words={hero.typedWords} />
              </h1>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="mt-5 max-w-[46ch] text-[15.5px] leading-[1.65] text-muted sm:mt-6 sm:text-[17px]">
                {hero.subcopy}
              </p>
            </Reveal>
            <Reveal delay={0.24}>
              <div className="mt-8 flex flex-wrap gap-3 sm:mt-9 sm:gap-3.5">
                <Link
                  href="#cta"
                  className="flex min-h-[52px] flex-1 items-center justify-center gap-2.5 whitespace-nowrap rounded-full bg-accent px-7 text-[14.5px] font-medium text-white shadow-[0_0_34px_rgba(229,9,20,0.5)] transition-all hover:-translate-y-0.5 hover:bg-accent-bright sm:flex-none"
                >
                  {hero.primaryCta} →
                </Link>
                <Link
                  href="#portfolio"
                  className="flex min-h-[52px] flex-1 items-center justify-center gap-2.5 whitespace-nowrap rounded-full border border-border bg-[#141417]/90 px-6 text-[14.5px] font-medium backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-accent sm:flex-none"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#E50914" strokeWidth={1.4} aria-hidden="true">
                    <circle cx="8" cy="8" r="6.4" />
                    <path d="M6.4 5.2 10.8 8l-4.4 2.8Z" fill="#E50914" stroke="none" />
                  </svg>
                  {hero.secondaryCta}
                </Link>
              </div>
            </Reveal>
          </div>
        </div>

        <PillarsGrid pillars={pillars} />
      </div>
    </section>
  );
}
