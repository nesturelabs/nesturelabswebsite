import type { MetadataRoute } from "next";
import { hasSinhala, serviceSlug, slugify } from "@nesturelabs/content";
import { localPath } from "@/lib/i18n";
import { getBlogPosts, getProjects, getSiteContent } from "@/lib/data";
import { estimatorReady } from "@/lib/estimate";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nesturelabs.com";

const PAGES = ["/about", "/services", "/portfolio", "/blog", "/contact", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const [posts, projects, content] = await Promise.all([getBlogPosts(), getProjects(), getSiteContent()]);
  const pages = [
    ...PAGES,
    ...(estimatorReady(content.estimator) ? ["/estimate"] : []),
    // /apps redirects away until a project is marked as our own product.
    ...(projects.some((p) => p.kind === "product") ? ["/apps"] : []),
  ];
  const translated = hasSinhala(content);
  // A page built from Site Content: once there is Sinhala, listed in both languages, each pointing at the other.
  const sitePage = (path: string, priority: number): MetadataRoute.Sitemap => {
    const en = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
    const entry = { url: en, lastModified, changeFrequency: "weekly" as const, priority };
    // The legal pages are English only.
    if (!translated || path === "/privacy" || path === "/terms") return [entry];
    const languages = { en, si: `${SITE_URL}${localPath("si", path)}` };
    return [
      { ...entry, alternates: { languages } },
      { ...entry, url: languages.si, alternates: { languages } },
    ];
  };
  return [
    ...sitePage("/", 1),
    ...pages.flatMap((path) => sitePage(path, 0.8)),
    // English only: the /si service pages still show mostly English text.
    ...content.services.map((s) => ({
      url: `${SITE_URL}/services/${serviceSlug(s)}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${post.slug}`,
      lastModified: new Date(`${post.publishedOn}T00:00:00Z`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...projects.map((p) => ({
      url: `${SITE_URL}/portfolio/${slugify(p.title)}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
