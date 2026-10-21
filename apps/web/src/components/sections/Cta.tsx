import type { SiteContent } from "@nesturelabs/content";
import { Reveal } from "@/components/ui/Reveal";
import { ContactForm } from "@/components/sections/ContactForm";

export function Cta({ content }: { content: SiteContent }) {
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
        <Reveal y={28} className="w-full max-w-[680px]">
          <div className="flex flex-col items-center gap-5 rounded-[24px] border border-border bg-[#0C0C0E]/[.94] p-10 text-center backdrop-blur-xl sm:p-12">
            <h2 className="max-w-[22ch] font-heading text-[34px] font-bold leading-[1.03] tracking-[-0.03em] lg:text-[54px]">
              {cta.headline}
            </h2>
            <p className="max-w-[48ch] text-base leading-[1.7] text-muted">{cta.subcopy}</p>
            <ContactForm primaryLabel={cta.primaryCta} secondaryLabel={cta.secondaryCta} />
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
          </div>
        </Reveal>
      </div>
    </section>
  );
}
