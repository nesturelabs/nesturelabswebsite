import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import Markdown, { type Components } from "react-markdown";
import { getBlogPost } from "@/lib/data";
import { readTime } from "@/lib/readTime";
import { Reveal } from "@/components/ui/Reveal";

// Posts are edited in the admin, so render on demand and revalidate on the
// site's usual cadence instead of pinning a list of slugs at build time.
export const revalidate = 60;
export const dynamicParams = true;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) return {};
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

const markdown: Components = {
  h2: ({ children }) => (
    <h2 className="mt-12 font-heading text-[24px] font-semibold tracking-[-0.02em] text-foreground">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-8 font-heading text-[19px] font-semibold tracking-[-0.02em] text-foreground">{children}</h3>
  ),
  p: ({ children }) => <p className="mt-5 leading-[1.8]">{children}</p>,
  ul: ({ children }) => <ul className="mt-5 flex list-disc flex-col gap-2 pl-5">{children}</ul>,
  ol: ({ children }) => <ol className="mt-5 flex list-decimal flex-col gap-2 pl-5">{children}</ol>,
  a: ({ href, children }) => (
    <a href={href} className="text-accent underline-offset-4 hover:text-accent-bright hover:underline">
      {children}
    </a>
  ),
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  blockquote: ({ children }) => (
    <blockquote className="mt-6 border-l-2 border-accent pl-5 italic text-foreground/80">{children}</blockquote>
  ),
  code: ({ children }) => (
    <code className="rounded bg-[#1A1A1D] px-1.5 py-0.5 font-mono text-[0.9em] text-foreground">{children}</code>
  ),
  pre: ({ children }) => (
    <pre className="mt-6 overflow-x-auto rounded-xl border border-border bg-[#0E0E10] p-4 text-[13px]">{children}</pre>
  ),
  img: ({ src, alt }) => {
    if (typeof src !== "string") return null;
    const className = "mt-6 w-full rounded-xl border border-border";
    // Only URLs next.config's images.remotePatterns allows (https) or local paths; anything else
    // an author pastes (http:, data:) falls back to a plain <img> rather than breaking.
    if (!src.startsWith("https://") && !(src.startsWith("/") && !src.startsWith("//"))) {
      // eslint-disable-next-line @next/next/no-img-element -- see above
      return <img src={src} alt={alt ?? ""} className={className} />;
    }
    // Real size unknown: width/height only set the request size and a placeholder ratio;
    // height:auto lets the loaded image keep its own aspect ratio.
    return (
      <Image
        src={src}
        alt={alt ?? ""}
        width={1440}
        height={810}
        sizes="(max-width: 760px) 100vw, 720px"
        className={className}
        style={{ height: "auto" }}
      />
    );
  },
};

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();

  return (
    <main>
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
          <h1 className="mt-5 font-heading text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] lg:text-[44px]">
            {post.title}
          </h1>
          {post.excerpt && <p className="mt-5 text-[17px] leading-[1.7] text-muted">{post.excerpt}</p>}
        </Reveal>

        {post.coverImageUrl && (
          <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-[18px] border border-border">
            <Image src={post.coverImageUrl} alt="" fill priority className="object-cover" />
          </div>
        )}

        {post.body && (
          <div className="mt-6 text-[15.5px] text-muted">
            <Markdown components={markdown}>{post.body}</Markdown>
          </div>
        )}

        <div className="mt-16 border-t border-border pt-8">
          <Link href="/contact" className="text-[14px] text-accent hover:text-accent-bright">
            Working on something like this? Let&apos;s talk →
          </Link>
        </div>
      </article>
    </main>
  );
}
