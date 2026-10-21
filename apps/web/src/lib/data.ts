import "server-only";
import { cache } from "react";
import { defaultSiteContent, siteContentSchema, type SiteContent, type ProjectRecord, type TestimonialRecord, type FaqRecord } from "@nesturelabs/content";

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
    const { prisma } = await import("@nesturelabs/db");
    const row = await prisma.siteSettings.findUnique({ where: { id: "main" } });
    if (!row) return defaultSiteContent;
    const parsed = siteContentSchema.safeParse(row.content);
    return parsed.success ? parsed.data : defaultSiteContent;
  }, defaultSiteContent);
});

export const getProjects = cache(async (): Promise<ProjectRecord[]> => {
  return safe(async () => {
    const { prisma } = await import("@nesturelabs/db");
    const rows = await prisma.project.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
    });
    return rows as unknown as ProjectRecord[];
  }, []);
});

export const getTestimonials = cache(async (): Promise<TestimonialRecord[]> => {
  return safe(async () => {
    const { prisma } = await import("@nesturelabs/db");
    const rows = await prisma.testimonial.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
    });
    return rows as unknown as TestimonialRecord[];
  }, []);
});

export const getFaqs = cache(async (): Promise<FaqRecord[]> => {
  return safe(async () => {
    const { prisma } = await import("@nesturelabs/db");
    const rows = await prisma.faqItem.findMany({
      where: { published: true },
      orderBy: { order: "asc" },
    });
    return rows as unknown as FaqRecord[];
  }, defaultSiteContent.faq.map((f, i) => ({ id: String(i), order: i, published: true, ...f })));
});
