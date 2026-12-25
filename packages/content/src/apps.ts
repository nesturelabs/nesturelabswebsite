/** Our own apps (projects with kind "product"): store links, screenshots and waitlist ids. Limits mirror *_our_apps.sql. */

export const MAX_SCREENSHOTS = 8;
const MAX_URL = 500;

/** An https store link, or null for anything else (blank, "#", http:, javascript:…). */
export function storeLink(url: string | null | undefined): string | null {
  const s = url?.trim() ?? "";
  if (!s.startsWith("https://")) return null;
  try {
    return new URL(s).hostname ? s : null;
  } catch {
    return null;
  }
}

const isImageRef = (s: string) => s.length <= MAX_URL && ((s.startsWith("/") && !s.startsWith("//")) || storeLink(s) !== null);

/** Screenshot URLs typed one per line in the admin. */
export function parseScreenshots(text: string): { ok: true; value: string[] } | { ok: false; error: string } {
  const value = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (value.length > MAX_SCREENSHOTS) return { ok: false, error: `At most ${MAX_SCREENSHOTS} screenshots.` };
  const bad = value.find((v) => !isImageRef(v));
  if (bad) return { ok: false, error: `Screenshot "${bad.slice(0, 60)}" must be an https:// link or a /path on this site.` };
  return { ok: true, value };
}

/** An app's id on the waitlist: its case-study slug. */
export const isAppSlug = (s: string) => /^[a-z0-9-]{1,80}$/.test(s);
