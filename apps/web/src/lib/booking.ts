/** The scheduler URL from Site Content → Booking, or null while it's unset or not https. */
export function embedUrl(raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  // Calendly only renders inline (no header, no cookie banner of its own) with these.
  if (url.hostname.endsWith("calendly.com")) {
    url.searchParams.set("embed_type", "Inline");
    url.searchParams.set("embed_domain", "nesturelabs.com");
    url.searchParams.set("hide_gdpr_banner", "1");
  }
  return url.toString();
}
