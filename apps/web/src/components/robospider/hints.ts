export type PageHints = { caseStudy: string; service: string; blog: string; portfolio: string; contact: string };

const TITLE_MAX = 40;

/** The line the robot offers on this page (from Site Content → Chat spider), or null when the page has none. */
export function pageHint(pathname: string, title: string | null, hints: PageHints): string | null {
  const template = /^\/portfolio\/[^/]+$/.test(pathname)
    ? hints.caseStudy
    : /^\/services\/[^/]+$/.test(pathname)
      ? hints.service
      : /^\/blog\/[^/]+$/.test(pathname)
        ? hints.blog
        : pathname === "/portfolio"
          ? hints.portfolio
          : pathname === "/contact"
            ? hints.contact
            : "";
  if (!template.trim()) return null;
  if (!template.includes("{title}")) return template;
  const t = title?.trim();
  if (!t) return null;
  return template.replace("{title}", t.length > TITLE_MAX ? `${t.slice(0, TITLE_MAX - 1)}…` : t);
}
