import type { SiteContent } from "@nesturelabs/content";
import { Reveal } from "@/components/ui/Reveal";
import { ServicesGrid } from "@/components/sections/ServicesGrid";

export function Services({ content }: { content: SiteContent }) {
  return (
    <section id="services" className="mx-auto max-w-[1440px] px-5 py-16 sm:px-10 lg:px-20">
      <Reveal>
        <div className="font-mono text-[10.5px] tracking-[0.22em] text-accent">OUR SERVICES</div>
        <h2 className="mt-4 max-w-[26ch] font-heading text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[50px]">
          Our Services Tailored for Your Success
        </h2>
        <p className="mt-4 max-w-[56ch] text-base leading-[1.7] text-muted">
          Comprehensive technology solutions designed to accelerate your digital transformation.
        </p>
      </Reveal>
      <ServicesGrid services={content.services} />
    </section>
  );
}
