import type { SiteContent } from "@nesturelabs/content";
import { Reveal } from "@/components/ui/Reveal";
import { ProblemsCounter } from "@/components/sections/ProblemsCounter";

/**
 * One cocoon per problem, spun by the spider one at a time as the reader
 * scrolls — each ring-icon below is a reserved slot the mascot system draws
 * into (see `data-wrap-card`); the matching pill on the left lights up once
 * its cocoon is fully wrapped.
 */
export function ProblemsWeSolve({ content }: { content: SiteContent }) {
  const { problemsIntro, services } = content;
  const problems = services.map((s) => s.problem);

  return (
    <section
      id="problems-we-solve"
      className="relative mx-auto max-w-[1440px] overflow-hidden px-5 py-20 sm:px-10 lg:px-20"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <Reveal className="min-w-0">
          <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.22em] text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#E50914]" />
            {problemsIntro.eyebrow}
          </div>
          <h2 className="mt-4 max-w-[22ch] font-heading text-[30px] font-semibold leading-[1.08] tracking-[-0.03em] lg:text-[44px]">
            {problemsIntro.headline}
          </h2>
          <p className="mt-4 max-w-[42ch] text-base leading-[1.7] text-muted">{problemsIntro.subcopy}</p>
          <ProblemsCounter total={problems.length} />
          <div className="mt-5 flex max-w-[38ch] flex-wrap gap-2">
            {problems.map((p) => (
              <span
                key={p}
                data-mascot-tag={p}
                className="rounded-full border border-border px-3.5 py-2 font-mono text-[11px] text-muted transition-colors duration-300"
              >
                {p}
              </span>
            ))}
          </div>
        </Reveal>

        {/* One reserved cell per problem — the mascot system draws a spun-silk cocoon icon into each as the spider wraps it. */}
        <div
          aria-hidden
          className="grid h-[320px] grid-cols-2 grid-rows-4 gap-4 sm:h-[420px] sm:grid-cols-4 sm:grid-rows-2 lg:h-[min(560px,58svh)] lg:gap-5"
        >
          {problems.map((p) => (
            <div key={p} data-wrap-card />
          ))}
        </div>
      </div>
    </section>
  );
}
