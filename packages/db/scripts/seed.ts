// Seeds a fresh Supabase project: the first admin login plus the default site
// content, projects, FAQ and blog posts from packages/content. Never overwrites content
// that already exists, so it's safe to re-run (re-running with a new
// ADMIN_PASSWORD resets that admin's password).
//
//   npm run db:seed        (reads packages/db/.env.local, then .env)
import bcrypt from "bcryptjs";
import { defaultBlogPosts, defaultProjects, defaultSiteContent } from "@nesturelabs/content";
import { getAdminClient } from "../src/client";
import { upsertAdminUser } from "../src/admin";
import { blogPostRow, faqRow, projectRow } from "../src/records";

for (const file of [".env.local", ".env"]) {
  try {
    process.loadEnvFile(file);
  } catch {
    // optional
  }
}

const MIN_PASSWORD_LENGTH = 12;

async function isEmpty(table: "projects" | "faq_items" | "blog_posts"): Promise<boolean> {
  const { count, error } = await getAdminClient().from(table).select("*", { count: "exact", head: true });
  if (error) throw new Error(`${table}: ${error.message}`);
  if (count === null) throw new Error(`${table}: table not found (apply supabase/migrations first)`);
  return count === 0;
}

async function main() {
  const db = getAdminClient();

  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD ?? "";
  if (email && password) {
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw new Error(`ADMIN_PASSWORD must be at least ${MIN_PASSWORD_LENGTH} characters.`);
    }
    await upsertAdminUser({
      email,
      name: process.env.ADMIN_NAME?.trim() || "Nesture Labs Admin",
      passwordHash: await bcrypt.hash(password, 12),
    });
    console.log(`✓ Admin login ready for ${email.toLowerCase()}`);
  } else {
    console.log("• Skipped the admin user: set ADMIN_EMAIL and ADMIN_PASSWORD in packages/db/.env.local, then re-run.");
  }

  const settings = await db
    .from("site_settings")
    .upsert({ id: "main", content: defaultSiteContent }, { onConflict: "id", ignoreDuplicates: true });
  if (settings.error) throw new Error(`site_settings: ${settings.error.message}`);
  console.log("✓ Site content");

  if (await isEmpty("projects")) {
    const { error } = await db.from("projects").insert(defaultProjects.map((p) => projectRow(p)));
    if (error) throw new Error(`projects: ${error.message}`);
    console.log(`✓ ${defaultProjects.length} starter projects`);
  }

  if (await isEmpty("faq_items")) {
    const rows = defaultSiteContent.faq.map((f, i) => faqRow({ ...f, order: i, published: true }));
    const { error } = await db.from("faq_items").insert(rows);
    if (error) throw new Error(`faq_items: ${error.message}`);
    console.log(`✓ ${rows.length} FAQ entries`);
  }

  if (await isEmpty("blog_posts")) {
    const rows = defaultBlogPosts.map((p) => blogPostRow({ ...p, published: true }));
    const { error } = await db.from("blog_posts").insert(rows);
    if (error) throw new Error(`blog_posts: ${error.message}`);
    console.log(`✓ ${rows.length} starter blog posts`);
  }

  console.log("Seed complete.");
}

main().catch((err) => {
  console.error("Seed failed:", err instanceof Error ? err.message : err);
  process.exit(1);
});
