import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { slugify } from "@nesturelabs/content";
import { getProjects, getSiteContent } from "@/lib/data";
import { notFoundMetadata } from "@/lib/seo";
import { markdown } from "@/components/ui/markdown";
import { Reveal } from "@/components/ui/Reveal";
import { CoverImage } from "@/components/ui/CoverImage";
import { CategoryArt } from "@/components/ui/CategoryArt";
import { embedUrl } from "@/lib/booking";

// Projects are edited in the admin: render on demand, revalidate on the site's usual cadence.
export const revalidate = 60;
export const dynamicParams = true;

/** Like service pages, the slug is the title's (renaming a project changes its URL). */
async function findProject(slug: string) {
  return (await getProjects()).find((p) => slugify(p.title) === slug) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const project = await findProject((await params).slug);
  if (!project) return notFoundMetadata();
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/portfolio/${slugify(project.title)}` },
    openGraph: {
      title: project.title,
      description: project.summary,
      ...(project.imageUrl ? { images: [{ url: project.imageUrl }] } : {}),
    },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const [project, { booking }] = await Promise.all([findProject((await params).slug), getSiteContent()]);
  if (!project) notFound();

  return (
    <main>
      <article className="mx-auto max-w-[860px] px-5 pb-24 pt-32 sm:px-10 sm:pt-40">
        <Reveal>
          <Link href="/portfolio" className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-foreground">
            ← All work
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-2.5 font-mono text-[10.5px] tracking-[0.14em] text-muted">
            <span className="rounded-full border border-border px-2 py-1 text-accent">{project.category.toUpperCase()}</span>
            <span>{project.sector.toUpperCase()}</span>
          </div>
          <h1 className="mt-5 font-heading text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] lg:text-[44px]">
            {project.title}
          </h1>
          <p className="mt-5 text-[17px] leading-[1.7] text-muted">{project.summary}</p>
        </Reveal>

        <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-[18px] border border-border bg-[#0E0E0F]">
          {project.imageUrl ? (
            <CoverImage src={project.imageUrl} alt="" priority />
          ) : (
            <CategoryArt category={project.category} className="absolute inset-0" />
          )}
        </div>

        {(project.result || project.stack.length > 0 || project.liveUrl) && (
          <div className="mt-8 flex flex-wrap items-center gap-2.5">
            {project.result && (
              <span className="rounded-md border border-border px-2.5 py-1.5 font-mono text-[11px] text-accent">{project.result}</span>
            )}
            {project.stack.map((t) => (
              <span key={t} className="rounded-full border border-border px-3 py-1.5 font-mono text-[10.5px] tracking-[0.08em] text-muted">
                {t}
              </span>
            ))}
            {project.liveUrl?.startsWith("https://") && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto text-[13.5px] text-accent hover:text-accent-bright"
              >
                Visit the live site ↗
              </a>
            )}
          </div>
        )}

        {project.body && (
          <div className="mt-6 text-[15.5px] text-muted">
            <Markdown components={markdown}>{project.body}</Markdown>
          </div>
        )}

        <div className="mt-16 border-t border-border pt-8">
          <Link href={embedUrl(booking.url) ? "/book" : "/contact"} className="text-[14px] text-accent hover:text-accent-bright">
            Working on something like this? Let&apos;s talk →
          </Link>
        </div>
      </article>
    </main>
  );
}
