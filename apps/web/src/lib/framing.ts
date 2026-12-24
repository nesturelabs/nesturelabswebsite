/**
 * Whether a site's response headers let nesturelabs.com show it in an iframe. A blocked site would
 * just render as an error box, so the case study shows a plain link instead.
 */
export function framingAllowed(headers: Headers, ourHost = "nesturelabs.com"): boolean {
  const xfo = headers.get("x-frame-options");
  if (xfo && /deny|sameorigin|allow-from/i.test(xfo)) return false;

  const csp = headers.get("content-security-policy");
  const directive = csp
    ?.split(";")
    .map((d) => d.trim())
    .find((d) => d.toLowerCase().startsWith("frame-ancestors"));
  if (!directive) return true;
  const sources = directive.split(/\s+/).slice(1).map((s) => s.toLowerCase());
  return sources.some((s) => {
    if (s === "*" || s === "https:") return true;
    const host = s.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    return host === ourHost || host === `*.${ourHost}` || host === `www.${ourHost}`;
  });
}
