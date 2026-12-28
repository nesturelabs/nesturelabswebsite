import type { Metadata } from "next";
import type { SiteContent } from "@nesturelabs/content";
import { getContent, isTranslated } from "@/lib/data";
import { alternatesFor, langFrom, type Lang, type LangProps } from "@/lib/i18n";

/** The picture a shared link shows (source: design/og-image.html). A page that sets its own openGraph replaces
 * the layout's, image included, so it has to name one. */
export const SHARE_IMAGE = "/og-image.png";

/** The 404's title and description. Pages that call notFound() return this from their own generateMetadata,
 * since Next renders their metadata, not not-found.tsx's, in that case. */
export async function notFoundMetadata(lang: Lang = "en"): Promise<Metadata> {
  const { seo } = await getContent(lang);
  // Overrides the layout's "index, follow", which otherwise sat beside Next's own noindex on every 404.
  return { title: seo.notFound.title, description: seo.notFound.description, robots: { index: false, follow: true } };
}

/** generateMetadata for a standalone page, edited under SEO in the admin. The route is the key itself (`about` → `/about`). */
export function pageMetadata(page: Exclude<keyof SiteContent["seo"], "home" | "notFound">) {
  return async ({ params }: LangProps): Promise<Metadata> => {
    const lang = await langFrom(params);
    const { seo } = await getContent(lang);
    const path = `/${page}`;
    // The legal pages' text is English only, so their /si address points search engines at the English one.
    const legal = page === "privacy" || page === "terms";
    const alternates = legal ? { canonical: path } : alternatesFor(lang, path, await isTranslated());
    return { title: seo[page].title, description: seo[page].description, alternates };
  };
}
