import { z } from "zod";
import { siteContentSchema } from "@nesturelabs/content";

export const BACKUP_FORMAT = "nesturelabs-backup";
export const MAX_BACKUP_BYTES = 5 * 1024 * 1024;

const id = z.string().uuid();
const nullableText = z.string().nullable().optional();

/** The shape `/backup/download` writes. Restoring re-validates every row, so a hand-edited or foreign file can't put bad data in. */
export const backupSchema = z.object({
  format: z.literal(BACKUP_FORMAT),
  version: z.literal(1),
  exportedAt: z.string(),
  siteContent: siteContentSchema.nullable(),
  projects: z.array(
    z.object({
      id,
      title: z.string().min(1),
      sector: z.string(),
      category: z.string(),
      summary: z.string(),
      stack: z.array(z.string()),
      result: nullableText,
      imageUrl: nullableText,
      liveUrl: nullableText,
      // Optional: backups from before case studies have none, and restoring them leaves the text alone.
      body: z.string().optional(),
      kind: z.enum(["client", "product"]).optional(),
      // Optional too (backups from before /apps); the DB checks keep store links https-only.
      playStoreUrl: nullableText.optional(),
      appStoreUrl: nullableText.optional(),
      screenshots: z.array(z.string()).max(8).optional(),
      order: z.number().int(),
      published: z.boolean(),
    }),
  ),
  testimonials: z.array(
    z.object({
      id,
      quote: z.string().min(1),
      clientName: z.string(),
      role: z.string(),
      company: z.string(),
      rating: z.number().int().min(1).max(5),
      avatarUrl: nullableText,
      order: z.number().int(),
      published: z.boolean(),
    }),
  ),
  faqs: z.array(
    z.object({ id, question: z.string().min(1), answer: z.string(), order: z.number().int(), published: z.boolean() }),
  ),
  // null when the backup was taken before the blog_posts table existed.
  blogPosts: z
    .array(
      z.object({
        id,
        slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
        title: z.string().min(1),
        category: z.string(),
        excerpt: z.string(),
        body: z.string(),
        coverImageUrl: nullableText,
        publishedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        published: z.boolean(),
      }),
    )
    .nullable(),
});

export type Backup = z.infer<typeof backupSchema>;
