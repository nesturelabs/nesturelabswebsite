import * as db from "@nesturelabs/db/admin";
import { auth } from "@/auth";
import { BACKUP_FORMAT } from "@/lib/backup";

/** null if the blog_posts table doesn't exist yet: a backup taken before that migration should still work. */
async function blogPostsIfPresent() {
  try {
    return await db.listBlogPosts();
  } catch (err) {
    if (/schema cache|does not exist/i.test((err as Error).message)) return null;
    throw err;
  }
}

export async function GET() {
  if (!(await auth())?.user) return new Response("Unauthorized", { status: 401 });

  const [siteContent, projects, testimonials, faqs, blogPosts] = await Promise.all([
    db.getSiteSettings(),
    db.listProjects(),
    db.listTestimonials(),
    db.listFaqs(),
    blogPostsIfPresent(),
  ]);

  const exportedAt = new Date().toISOString();
  const backup = { format: BACKUP_FORMAT, version: 1, exportedAt, siteContent, projects, testimonials, faqs, blogPosts };

  return new Response(JSON.stringify(backup, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="nesturelabs-backup-${exportedAt.slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
