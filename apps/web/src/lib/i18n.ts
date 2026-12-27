import type { Lang } from "@nesturelabs/content";

// English lives at clean URLs, Sinhala under /si. next.config.ts rewrites the clean ones to /en/...
// internally, so the server sees /en/about where the browser shows /about.

export type { Lang };

export const asLang = (value: string): Lang => (value === "si" ? "si" : "en");

/** What every page under app/[lang] receives. */
export type LangProps = { params: Promise<{ lang: string }> };
export const langFrom = async (params: LangProps["params"]): Promise<Lang> => asLang((await params).lang);

export const langOf = (pathname: string): Lang => (/^\/si(?=\/|$)/.test(pathname) ? "si" : "en");

/** The path without its language segment: "/si/about" and "/en/about" are both "/about". */
export const stripLang = (pathname: string): string => pathname.replace(/^\/(en|si)(?=\/|$)/, "") || "/";

/** An internal link as it should read in this language. External, anchor, mail and admin/API links are left alone. */
export function localPath(lang: Lang, href: string): string {
  if (lang === "en" || !href.startsWith("/") || href.startsWith("//")) return href;
  if (/^\/(si|admin|api)(?=[/?#]|$)/.test(href)) return href;
  return /^\/(?=[?#]|$)/.test(href) ? `/si${href.slice(1)}` : `/si${href}`;
}

/** Canonical and hreflang for a page whose copy comes from Site Content. Until it has Sinhala, /si is just a copy. */
export function alternatesFor(lang: Lang, path: string, translated: boolean) {
  if (!translated) return { canonical: path };
  const si = localPath("si", path);
  return { canonical: lang === "si" ? si : path, languages: { en: path, si, "x-default": path } };
}
