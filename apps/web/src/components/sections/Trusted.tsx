import type { SiteContent } from "@nesturelabs/content";
import { Reveal } from "@/components/ui/Reveal";
import { Counter } from "@/components/ui/Counter";
import { getProjects } from "@/lib/data";
import { liveStats } from "@/lib/liveStats";

export async function Trusted({ content }: { content: SiteContent }) {
  const intro = content.sections.trusted;
  const [stats, projects] = await Promise.all([liveStats(content.trustedStats), getProjects()]);
  // Real project names, repeated so a short list still fills the scrolling strip.
  const names = projects.map((p) => p.title);
  const marquee = names.length ? Array.from({ length: Math.ceil(8 / names.length) }, () => names).flat() : [];
  return (
    <section id="trusted" className="border-y border-border bg-[#0E0E0F]/40 py-16">
      <div className="mx-auto max-w-[1440px] px-5 sm:px-10 lg:px-20">
        <Reveal>
          <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.22em] text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#E50914]" />
            {intro.eyebrow}
          </div>
          <h2 className="mt-4 max-w-[24ch] font-heading text-[30px] font-semibold leading-[1.08] tracking-[-0.03em] lg:text-[40px]">
            {intro.headline}
          </h2>
          {intro.subcopy && <p className="mt-4 max-w-[56ch] text-base leading-[1.7] text-muted">{intro.subcopy}</p>}
        </Reveal>
      </div>
      <div
        data-mascot="trusted-marquee"
        className="mt-10 overflow-hidden"
        style={{ WebkitMaskImage: "linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)", maskImage: "linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)" }}
      >
        <div className="nl-marquee-track flex w-max gap-[18px]">
          {[0, 1].map((rep) => (
            <div key={rep} aria-hidden={rep === 1} className="flex gap-[18px] pr-[18px]">
              {marquee.map((c, i) => (
                <div
                  key={i}
                  className="flex h-[66px] min-w-[172px] items-center justify-center whitespace-nowrap rounded-xl border border-border bg-[#141417]/[.88] px-6 font-mono text-[11px] tracking-[0.14em] text-muted"
                >
                  {c.toUpperCase()}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div id="trusted-grid" className="mx-auto mt-14 grid max-w-[1440px] grid-cols-2 gap-4 px-5 sm:px-10 lg:grid-cols-4 lg:px-20">
        {stats.map((s) => (
          <div
            key={s.label}
            data-mascot-card
            className="flex flex-col gap-3 rounded-2xl border border-border bg-[#141417]/[.88] p-5 transition-colors hover:border-accent"
          >
            <div className="font-mono text-[10px] tracking-[0.18em] text-muted">{s.label.toUpperCase()}</div>
            <Counter value={s.value} className="font-heading text-[34px] font-bold tracking-[-0.03em]" />
            <div className="h-0.5 overflow-hidden rounded-full bg-border">
              <div className="nl-mascot-fill h-full w-full origin-left scale-x-0 bg-accent transition-transform duration-700" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
