import type { SiteContent } from "@nesturelabs/content";
import { Reveal } from "@/components/ui/Reveal";
import type { SectionHeading } from "@/components/sections/heading";
import { ServicesGrid } from "@/components/sections/ServicesGrid";

export function Services({
  content,
  as: Heading = "h2",
}: {
  content: SiteContent;
  as?: SectionHeading;
}) {
  return (
    <section id="services" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 lg:px-20">
      <Reveal>
        <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.22em] text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#E50914]" />
          OUR SERVICES
        </div>
        <Heading className="mt-4 max-w-[26ch] font-heading text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[50px]">
          Our Services Tailored for Your Success
        </Heading>
        <p className="mt-4 max-w-[56ch] text-base leading-[1.7] text-muted">
          Comprehensive technology solutions designed to accelerate your digital transformation.
        </p>
      </Reveal>
      <ServicesGrid services={content.services} />
    </section>
  );
}
