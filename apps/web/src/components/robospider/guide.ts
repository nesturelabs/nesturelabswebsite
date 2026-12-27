/** Where a "show me" request from the chat takes the visitor, as a page path plus the element to point at. */
import { localPath, type Lang } from "../../lib/i18n";

export type GuideTarget = { path: string; hash: string | null; selector: string };

const SAFE = /^[a-z0-9-]+$/;

/**
 * The server already allowlists places; this second check keeps the browser from ever following anything
 * but this site's own paths, and keeps slugs from breaking out of the CSS selector.
 */
export function guideTarget(place: string, highlight?: string, lang: Lang = "en"): GuideTarget | null {
  const m = /^\/([a-z0-9/-]*)(?:#([a-z0-9-]+))?$/.exec(place);
  if (!m || place.startsWith("//")) return null;
  if (highlight !== undefined && !SAFE.test(highlight)) return null;
  const path = localPath(lang, `/${m[1]}`);
  const hash = m[2] ?? null;
  const selector = highlight ? `a[href="${localPath(lang, `/portfolio/${highlight}`)}"]` : hash ? `#${hash}` : "h1";
  return { path, hash, selector };
}
