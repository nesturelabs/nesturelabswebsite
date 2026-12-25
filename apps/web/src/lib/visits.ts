import type { Device } from "@nesturelabs/db";

// Crawlers, link unfurlers, uptime checks and scripts — not visitors.
const NOT_A_PERSON =
  /bot|crawl|spider|slurp|facebookexternalhit|embedly|preview|headless|lighthouse|pingdom|uptime|monitor|curl|wget|python-requests|go-http-client/i;

export function isBot(userAgent: string | null): boolean {
  return !userAgent || NOT_A_PERSON.test(userAgent);
}

/** Only the class is kept; the user-agent string itself is never stored. */
export function deviceFrom(userAgent: string): Device {
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(userAgent)) return "tablet";
  if (/Mobi|iPhone|iPod|Android/i.test(userAgent)) return "mobile";
  return "desktop";
}

/** Two-letter country from the host's geo header (Vercel or Cloudflare). Unknown ("XX") and anything malformed become null. */
export function countryFrom(headers: Headers): string | null {
  const raw = (headers.get("x-vercel-ip-country") ?? headers.get("cf-ipcountry") ?? "").toUpperCase();
  return /^[A-Z]{2}$/.test(raw) && raw !== "XX" ? raw : null;
}

/** The path to store: starts with "/", query string and fragment dropped (they can carry emails or tokens), at most 300 chars. */
export function cleanPath(path: unknown): string | null {
  if (typeof path !== "string" || !path.startsWith("/") || path.startsWith("//")) return null;
  const bare = path.split(/[?#]/)[0];
  return bare.length <= 300 ? bare : null;
}

/**
 * The campaign a landing came from: the landing URL's `from` parameter (e.g. ?from=fb-launch), lowercased, only
 * a-z, 0-9 and "-", at most 32 chars; null if absent or nothing is left. It names a post or ad, never a person.
 */
export function campaignTag(url: unknown): string | null {
  if (typeof url !== "string" || !url) return null;
  try {
    const raw = new URL(url, "https://localhost").searchParams.get("from") ?? "";
    const tag = raw.toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 32);
    return tag || null;
  } catch {
    return null;
  }
}

/** Just the referring site's hostname, without "www."; null for our own site, a non-web URL, or anything unparsable. */
export function referrerHost(referrer: unknown, ownHost: string | null): string | null {
  if (typeof referrer !== "string" || !referrer) return null;
  try {
    const url = new URL(referrer);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    const own = ownHost?.toLowerCase().split(":")[0].replace(/^www\./, "");
    return host && host !== own && host.length <= 255 ? host : null;
  } catch {
    return null;
  }
}
