import "server-only";
import { cache } from "react";
import { defaultSiteContent, defaultProjects, siteContentSchema, type SiteContent, type ProjectRecord, type TestimonialRecord, type FaqRecord } from "@nesturelabs/content";
import {
  getPublishedSiteContent,
  listPublishedFaqs,
  listPublishedProjects,
  listPublishedTestimonials,
} from "@nesturelabs/db";

async function safe<T>(fn: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("[data] falling back to static content:", (err as Error).message);
    }
    return fallback;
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
