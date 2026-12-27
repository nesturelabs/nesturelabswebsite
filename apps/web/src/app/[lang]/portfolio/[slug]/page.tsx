import type { Metadata } from "next";
import { LocalLink as Link } from "@/components/ui/LocalLink";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { slugify } from "@nesturelabs/content";
import { getContent, getProjects } from "@/lib/data";
import { asLang } from "@/lib/i18n";
import { JsonLd } from "@/components/ui/JsonLd";
import { softwareLd, SITE_URL } from "@/lib/structuredData";
import { notFoundMetadata } from "@/lib/seo";
import { markdown } from "@/components/ui/markdown";
import { Reveal } from "@/components/ui/Reveal";
import { CoverImage } from "@/components/ui/CoverImage";
import { CategoryArt } from "@/components/ui/CategoryArt";
import { embedUrl } from "@/lib/booking";
import { canPreview } from "@/lib/livePreview";

// Projects are edited in the admin: render on demand, revalidate on the site's usual cadence.
export const revalidate = 60;
export const dynamicParams = true;

/** Like service pages, the slug is the title's (renaming a project changes its URL). */
async function findProject(slug: string) {
  return (await getProjects()).find((p) => slugify(p.title) === slug) ?? null;
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const project = await findProject(slug);
  if (!project) return notFoundMetadata(asLang(lang));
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

export default async function CaseStudyPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const [project, { booking, company }] = await Promise.all([findProject(slug), getContent(asLang(lang))]);
  if (!project) notFound();
  const preview = await canPreview(project.liveUrl);

  return (
    <main>
      <JsonLd data={softwareLd(project, slugify(project.title), { url: SITE_URL, name: company.name })} />
      <article className="mx-auto max-w-[860px] px-5 pb-24 pt-32 sm:px-10 sm:pt-40">
        <Reveal>
          <Link href="/portfolio" className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-foreground">
            ← All work
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-2.5 font-mono text-[10.5px] tracking-[0.14em] text-muted">
            <span className="rounded-full border border-border px-2 py-1 text-accent">{project.category.toUpperCase()}</span>
            <span>{project.sector.toUpperCase()}</span>
            <span aria-hidden>·</span>
            <span>{project.kind === "product" ? "OUR PRODUCT" : "CLIENT PROJECT"}</span>
          </div>
          <h1 className="mt-5 font-heading text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] lg:text-[44px]">
            {project.title}
          </h1>
          <p className="mt-5 text-[17px] leading-[1.7] text-muted">{project.summary}</p>
        </Reveal>

        {preview && project.liveUrl ? (
          // The site itself, live — only when its headers allow being framed (see canPreview).
          <figure className="mt-10 overflow-hidden rounded-[18px] border border-border bg-[#0E0E0F]">
            <figcaption className="flex items-center gap-3 border-b border-border px-4 py-2.5">
              <span aria-hidden className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#2A2A2F]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#2A2A2F]" />
                <span className="h-2.5 w-2.5 rounded-full bg-[#2A2A2F]" />
              </span>
              <span className="truncate font-mono text-[11px] text-muted">{project.liveUrl.replace(/^https:\/\//, "")}</span>
              <span className="ml-auto font-mono text-[10px] tracking-[0.14em] text-accent">LIVE PREVIEW</span>
            </figcaption>
            <iframe
              src={project.liveUrl}
              title={`${project.title} — live site`}
              loading="lazy"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              referrerPolicy="no-referrer"
              className="block aspect-[16/10] w-full bg-white"
            />
          </figure>
        ) : (
          <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-[18px] border border-border bg-[#0E0E0F]">
            {project.imageUrl ? (
              <CoverImage src={project.imageUrl} alt="" priority />
            ) : (
              <CategoryArt category={project.category} className="absolute inset-0" />
            )}
          </div>
        )}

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
