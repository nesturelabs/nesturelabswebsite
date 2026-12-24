import type { SiteContent } from "@nesturelabs/content";
import { Counter } from "@/components/ui/Counter";
import { liveStats } from "@/lib/liveStats";

export async function Results({ content }: { content: SiteContent }) {
  const stats = await liveStats(content.resultStats);
  return (
    <section id="results" className="border-y border-border bg-[#0E0E0F]/40 py-16">
      <div id="results-grid" className="mx-auto grid max-w-[1440px] grid-cols-2 gap-4 px-5 sm:px-10 lg:grid-cols-4 lg:px-20">
        {stats.map((s) => (
          <div
            key={s.label}
            data-mascot-card
            className="flex flex-col gap-2.5 rounded-2xl border border-border bg-[#141417]/[.88] p-5 transition-colors hover:border-accent"
          >
            <div className="font-mono text-[10px] tracking-[0.18em] text-muted">{s.label.toUpperCase()}</div>
            <Counter value={s.value} className="font-heading text-[32px] font-bold tracking-[-0.03em]" />
          </div>
        ))}
      </div>
    </section>
  );
}
