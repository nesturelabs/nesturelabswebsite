import type { Metadata } from "next";
import type { SiteContent } from "@nesturelabs/content";
import { getSiteContent } from "@/lib/data";

/** Title and description for a standalone page, edited under SEO in the admin. The route is the key itself (`about` → `/about`). */
export async function pageMetadata(page: Exclude<keyof SiteContent["seo"], "home">): Promise<Metadata> {
  const { seo } = await getSiteContent();
  return { title: seo[page].title, description: seo[page].description, alternates: { canonical: `/${page}` } };
}
