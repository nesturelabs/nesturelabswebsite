import type { MetadataRoute } from "next";
import { slugify } from "@nesturelabs/content";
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
  return [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    ...pages.map((path) => ({
      url: `${SITE_URL}${path}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: 0.8,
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
