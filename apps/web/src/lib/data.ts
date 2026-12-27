import "server-only";
import { cache } from "react";
import { defaultSiteContent, defaultProjects, defaultBlogPosts, siteContentSchema, hasSinhala, localize, type Lang, type SiteContent, type ProjectRecord, type TestimonialRecord, type FaqRecord, type BlogPostRecord } from "@nesturelabs/content";
import {
  getPublishedBlogPost,
  getPublishedSiteContent,
  listPublishedBlogPosts,
  listPublishedFaqs,
  listPublishedProjects,
  listPublishedTestimonials,
} from "@nesturelabs/db";

/**
 * How long a database read may block a page render before we give up and serve
 * the static fallback instead. Without this, an unreachable Supabase (paused
 * project, DNS failure, network blip) makes *every* request hang for however
 * long the platform's own connect timeout happens to be — measured at ~7s —
 * so the whole site crawls rather than degrading. The trade-off is deliberate:
 * a backend too slow to answer in time is treated the same as one that is
 * down, which this app already handles by design (see CLAUDE.md).
 */
const DB_TIMEOUT_MS = 3000;

class DbTimeout extends Error {
  constructor() {
    super(`timed out after ${DB_TIMEOUT_MS}ms`);
  }
}

/**
 * While the database is unreachable, skip straight to the fallback instead of
 * making every single request re-pay `DB_TIMEOUT_MS`. Kept short so a recovered
 * backend is picked up again quickly — pages revalidate on their own cadence
 * (60s) anyway, so this never pins content to the fallback for long.
 */
const DB_COOLDOWN_MS = 10_000;
let unreachableUntil = 0;

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  if (Date.now() < unreachableUntil) return fallback;

  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const value = await Promise.race([
      fn(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new DbTimeout()), DB_TIMEOUT_MS);
      }),
    ]);
    unreachableUntil = 0;
    return value;
  } catch (err) {
    unreachableUntil = Date.now() + DB_COOLDOWN_MS;
    if (process.env.NODE_ENV !== "production") {
      console.warn("[data] falling back to static content:", (err as Error).message);
    }
    return fallback;
  } finally {
    // Or the pending timer keeps the request's event loop work alive after a
    // fast, successful read has already returned.
    clearTimeout(timer);
  }
}

export const getSiteContent = cache(async (): Promise<SiteContent> => {
  return safe(async () => {
    const raw = await getPublishedSiteContent();
    if (!raw) return defaultSiteContent;
    const parsed = siteContentSchema.safeParse(raw);
    return parsed.success ? parsed.data : defaultSiteContent;
  }, defaultSiteContent);
});

/** Site Content as this language sees it: Sinhala where a current translation exists, English elsewhere. */
export const getContent = cache(async (lang: Lang): Promise<SiteContent> => localize(await getSiteContent(), lang));

/** False until the first Sinhala translation is saved; until then /si is kept out of search engines. */
export const isTranslated = async (): Promise<boolean> => hasSinhala(await getSiteContent());

export const getProjects = cache(async (): Promise<ProjectRecord[]> => {
  return safe<ProjectRecord[]>(listPublishedProjects, defaultProjects);
});

export const getTestimonials = cache(async (): Promise<TestimonialRecord[]> => {
  return safe<TestimonialRecord[]>(listPublishedTestimonials, []);
});

export const getFaqs = cache(async (): Promise<FaqRecord[]> => {
  return safe<FaqRecord[]>(
    listPublishedFaqs,
    defaultSiteContent.faq.map((f, i) => ({ id: String(i), order: i, published: true, ...f })),
  );
});

export const getBlogPosts = cache(async (): Promise<BlogPostRecord[]> => {
  return safe<BlogPostRecord[]>(listPublishedBlogPosts, defaultBlogPosts);
});

/** A published post by slug. Falls back to the default posts, so /blog/[slug] works when the database doesn't. */
export const getBlogPost = cache(async (slug: string): Promise<BlogPostRecord | null> => {
  return safe<BlogPostRecord | null>(
    () => getPublishedBlogPost(slug),
    defaultBlogPosts.find((p) => p.slug === slug) ?? null,
  );
});

