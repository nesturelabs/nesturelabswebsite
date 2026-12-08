import type { SiteContent } from "@nesturelabs/content";
import { Reveal } from "@/components/ui/Reveal";

/**
 * How the spider weaves its web, step by step (narrated by the list below,
 * each step lighting up as its stage of the animation finishes), ending with
 * a few insects flying in and getting stuck. The animation itself lives in
 * MascotOverlay — this just reserves the anchor box and renders the content
 * either side of it.
 */
export function HowWeThink({ content }: { content: SiteContent }) {
  const { howWeThink } = content;

  return (
    // The weave + bug-catch animation needs far more scroll distance than
    // this content is tall, or it races through in under a second and the
    // bug-catching phase flashes by unnoticed. So the actual text+diagram
    // row is `sticky` inside a much taller track: the reader keeps watching
    // the same row while scrolling supplies a long, slow timeline for it
    // (MascotOverlay measures this row's *live* position every tick and
    // translates the drawn web to match, since it can't assume a fixed
    // document position for something `sticky`).
    <section id="web-weave" className="relative mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-20">
      <div className="h-[240vh]">
        <div className="sticky top-[104px] grid items-center gap-10 overflow-hidden py-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
          <Reveal className="min-w-0">
            <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.22em] text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#E50914]" />
              {howWeThink.eyebrow}
            </div>
            <h2 className="mt-4 max-w-[20ch] font-heading text-[30px] font-semibold leading-[1.08] tracking-[-0.03em] lg:text-[44px]">
              {howWeThink.headline}
            </h2>
            <p className="mt-4 max-w-[42ch] text-base leading-[1.7] text-muted">{howWeThink.subcopy}</p>

            <div className="mt-8 flex flex-col gap-2.5">
              {howWeThink.steps.map((step, i) => (
                <div key={step} data-weave-step className="flex items-center gap-3.5">
                  <span className="font-mono text-[10px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                  <span className="nl-step-dash h-px w-7 bg-border" />
                  <span className="nl-step-label font-heading text-[14.5px] font-semibold text-muted">{step}</span>
                </div>
              ))}
            </div>
          </Reveal>

          {/* Where the spider weaves its web, then a few insects fly in and get stuck — a reserved square the mascot system fills in. */}
          <div data-web-anchor aria-hidden className="h-[320px] w-full sm:h-[420px] lg:h-[min(560px,58svh)]" />
        </div>
      </div>
    </section>
  );
}
