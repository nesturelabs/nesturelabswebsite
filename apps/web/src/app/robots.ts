import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://nesturelabs.com";

export default function robots(): MetadataRoute.Robots {
  return {
    // The CMS shares this domain under /admin (vercel.json); nothing there is for search engines.
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/testimonial/", "/si/testimonial/"] },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
