/** schema.org JSON-LD for the pages Google can show richer results for. */

type Site = { url: string; name: string };
type Ld = Record<string, unknown>;

/** JSON for a <script type="application/ld+json">: editors write this text, so no "<" may close the tag early. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function articleLd(
  post: { slug: string; title: string; excerpt: string; publishedOn: string; coverImageUrl?: string | null },
  site: Site,
): Ld {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.publishedOn,
    mainEntityOfPage: `${site.url}/blog/${post.slug}`,
    ...(post.coverImageUrl ? { image: new URL(post.coverImageUrl, site.url).href } : {}),
    author: { "@type": "Organization", name: site.name, url: site.url },
    publisher: { "@type": "Organization", name: site.name, url: site.url },
  };
}

/** Only our own products are software we publish; client work gets no block. */
export function softwareLd(
  project: { title: string; summary: string; category: string; kind?: string },
  slug: string,
  site: Site,
): Ld | null {
  if (project.kind !== "product") return null;
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.title,
    description: project.summary,
    applicationCategory: project.category === "mobile" ? "MobileApplication" : "WebApplication",
    url: `${site.url}/portfolio/${slug}`,
    publisher: { "@type": "Organization", name: site.name, url: site.url },
  };
}

export function faqLd(faqs: { question: string; answer: string }[]): Ld | null {
  if (faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nesturelabs.com";
