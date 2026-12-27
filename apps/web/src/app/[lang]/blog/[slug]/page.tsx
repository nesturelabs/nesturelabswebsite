import { notFoundMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { LocalLink as Link } from "@/components/ui/LocalLink";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { markdown } from "@/components/ui/markdown";
import { getContent, getBlogPost } from "@/lib/data";
import { asLang } from "@/lib/i18n";
import { NewsletterSignup } from "@/components/ui/NewsletterSignup";
import { readTime } from "@/lib/readTime";
import { Reveal } from "@/components/ui/Reveal";
import { CoverImage } from "@/components/ui/CoverImage";
import { JsonLd } from "@/components/ui/JsonLd";
import { articleLd, SITE_URL } from "@/lib/structuredData";

// Posts are edited in the admin, so render on demand and revalidate on the
// site's usual cadence instead of pinning a list of slugs at build time.
export const revalidate = 60;
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) return notFoundMetadata(asLang(lang));
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedOn,
      ...(post.coverImageUrl ? { images: [{ url: post.coverImageUrl }] } : {}),
    },
  };
}

/** "2026-09-12" -> "12 September 2026", read as a calendar date so no time zone can shift it a day. */
function formatDate(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default async function BlogPostPage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const [post, { newsletter, company }] = await Promise.all([getBlogPost(slug), getContent(asLang(lang))]);
  if (!post) notFound();

  return (
    <main>
      <JsonLd data={articleLd(post, { url: SITE_URL, name: company.name })} />
      <article className="mx-auto max-w-[760px] px-5 pb-24 pt-32 sm:px-10 sm:pt-40">
        <Reveal>
          <Link href="/blog" className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-foreground">
            ← All posts
          </Link>
          <div className="mt-6 flex flex-wrap items-center gap-2.5 font-mono text-[10.5px] tracking-[0.14em] text-muted">
            <span className="rounded-full border border-border px-2 py-1 text-accent">{post.category.toUpperCase()}</span>
            <time dateTime={post.publishedOn}>{formatDate(post.publishedOn)}</time>
            <span aria-hidden>·</span>
            <span>{readTime(post.body)}</span>
          </div>
          <h1 lang="en" className="mt-5 font-heading text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] lg:text-[44px]">
            {post.title}
          </h1>
          {post.excerpt && <p className="mt-5 text-[17px] leading-[1.7] text-muted">{post.excerpt}</p>}
        </Reveal>

        {post.coverImageUrl && (
          <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-[18px] border border-border">
            <CoverImage src={post.coverImageUrl} alt="" priority />
          </div>
        )}

        {post.body && (
          <div lang="en" className="mt-6 text-[15.5px] text-muted">
            <Markdown components={markdown}>{post.body}</Markdown>
          </div>
        )}

        <div className="mt-16 border-t border-border pt-8">
          <Link href="/contact" className="text-[14px] text-accent hover:text-accent-bright">
            Working on something like this? Let&apos;s talk →
          </Link>
        </div>
        <div className="mt-10 rounded-[18px] border border-border bg-[#0E0E10] p-6 sm:p-8">
          <NewsletterSignup text={newsletter} source="blog" />
        </div>
      </article>
    </main>
  );
}
