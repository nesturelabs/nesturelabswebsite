import type { Metadata } from "next";
import type { SiteContent } from "@nesturelabs/content";
import { getSiteContent } from "@/lib/data";

/** The 404's title and description. Pages that call notFound() return this from their own generateMetadata,
 * since Next renders their metadata, not not-found.tsx's, in that case. */
export async function notFoundMetadata(): Promise<Metadata> {
  const { seo } = await getSiteContent();
  // Overrides the layout's "index, follow", which otherwise sat beside Next's own noindex on every 404.
  return { title: seo.notFound.title, description: seo.notFound.description, robots: { index: false, follow: true } };
}

/** Title and description for a standalone page, edited under SEO in the admin. The route is the key itself (`about` → `/about`). */
export async function pageMetadata(page: Exclude<keyof SiteContent["seo"], "home" | "notFound">): Promise<Metadata> {
  const { seo } = await getSiteContent();
  return { title: seo[page].title, description: seo[page].description, alternates: { canonical: `/${page}` } };
}
