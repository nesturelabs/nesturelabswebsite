import type { SiteContent } from "@nesturelabs/content";
import { Reveal } from "@/components/ui/Reveal";
import type { SectionHeading } from "@/components/sections/heading";
import { ContactForm } from "@/components/sections/ContactForm";
import { embedUrl } from "@/lib/booking";
import { LocalLink as Link } from "@/components/ui/LocalLink";
import { estimatorReady } from "@/lib/estimate";

export function Cta({
  content,
  as: Heading = "h2",
}: {
  content: SiteContent;
  as?: SectionHeading;
}) {
  const { cta } = content;
  return (
    <section id="cta" className="relative overflow-hidden px-5 py-28 sm:px-10 lg:px-20">
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 60% at 50% 45%, rgba(139,0,0,0.34), rgba(5,5,5,0) 72%), linear-gradient(180deg, rgba(229,9,20,0.10), rgba(5,5,5,0) 60%)",
        }}
      />
      <div className="relative mx-auto flex max-w-[1440px] justify-center">
        <Reveal y={28} className="relative w-full max-w-[680px]">
          <div
            id="cta-card"
            data-mascot-card
            className="flex flex-col items-center gap-5 rounded-[24px] border border-border bg-[#0C0C0E]/[.94] p-10 text-center backdrop-blur-xl sm:p-12"
          >
            <Heading className="max-w-[22ch] font-heading text-[34px] font-bold leading-[1.03] tracking-[-0.03em] lg:text-[54px]">
              {cta.headline}
            </Heading>
            <p className="max-w-[48ch] text-base leading-[1.7] text-muted">{cta.subcopy}</p>
            <ContactForm primaryLabel={cta.primaryCta} secondaryLabel={cta.secondaryCta} booking={embedUrl(content.booking.url) ? content.booking : undefined} />
            <div className="mt-1.5 flex flex-wrap justify-center gap-2.5">
              {cta.badges.map((b) => (
                <span
                  key={b}
                  className="flex items-center gap-2 rounded-full border border-border px-4 py-2 font-mono text-[10px] tracking-[0.14em] text-muted"
                >
                  <span className="h-[5px] w-[5px] rounded-full bg-accent" />
                  {b}
                </span>
              ))}
            </div>
            {estimatorReady(content.estimator) && (
              <Link href="/estimate" className="text-[13.5px] text-muted underline-offset-4 hover:text-foreground hover:underline">
                {content.estimator.ctaLink}
              </Link>
            )}
          </div>
          <span
            aria-hidden
            className="nl-cta-ripple nl-cta-ripple-1 pointer-events-none absolute inset-0 rounded-full border border-accent"
          />
          <span
            aria-hidden
            className="nl-cta-ripple nl-cta-ripple-2 pointer-events-none absolute inset-0 rounded-full border border-accent"
          />
        </Reveal>
      </div>
    </section>
  );
}
