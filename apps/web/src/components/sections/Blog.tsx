import type { SiteContent } from "@nesturelabs/content";
import { Reveal } from "@/components/ui/Reveal";
import type { SectionHeading } from "@/components/sections/heading";
import { BlogGrid } from "@/components/sections/BlogGrid";

export function Blog({
  content,
  as: Heading = "h2",
}: {
  content: SiteContent;
  as?: SectionHeading;
}) {
  return (
    <section id="blog" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-10 lg:px-20">
      <Reveal>
        <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.22em] text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#E50914]" />
          FROM THE BLOG
        </div>
        <Heading className="mt-4 max-w-[22ch] font-heading text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[50px]">
          Field notes from the build.
        </Heading>
        <p className="mt-4 max-w-[56ch] text-base leading-[1.7] text-muted">
          Short, practical write-ups from inside real engagements — no thought-leadership filler.
        </p>
      </Reveal>
      <BlogGrid posts={content.blogPosts} />
    </section>
  );
}
