// Admin entry point — secret key, bypasses RLS. Import only from server code
// in apps/admin (server actions, server components, Auth.js authorize()),
// behind the admin login.
import { fail, getAdminClient } from "./client";
import type { Json } from "./database.types";
import {
  blogPostRow,
  faqRow,
  searchFilter,
  projectRow,
  testimonialRow,
  toAdminUser,
  toBlogPost,
  toContactSubmission,
  toFaqItem,
  toNewsletterSubscriber,
  toAppWaitlistEntry,
  toTestimonialInvite,
  toProject,
  toTestimonial,
} from "./records";
import type {
  AppWaitlistEntry,
  ChatQuestionStats,
  AdminUser,
  PageViewStats,
  BlogPost,
  BlogPostInput,
  ContactSubmission,
  FaqInput,
  FaqItem,
  NewsletterSubscriber,
  TestimonialInvite,
  Project,
  ProjectInput,
  Testimonial,
  TestimonialInput,
} from "./records";

type CountedTable = "projects" | "testimonials" | "faq_items" | "contact_submissions" | "blog_posts";

async function count(table: CountedTable): Promise<number> {
  const { count: total, error } = await getAdminClient().from(table).select("*", { count: "exact", head: true });
  if (error) fail(`${table} count`, error);
  // A HEAD request against a missing table comes back as "no content", not an
  // error, so a null count means the schema isn't there.
  if (total === null) fail(`${table} count`, { message: "no count returned (has the migration been applied?)" });
  return total;
}

/** A malformed id (e.g. a hand-edited URL) is "not found", not a server error. */
function isInvalidId(error: { code?: string }): boolean {
  return error.code === "22P02";
}

// --- Site content --------------------------------------------------------

export async function getSiteSettings(): Promise<unknown> {
  const { data, error } = await getAdminClient().from("site_settings").select("content").eq("id", "main").maybeSingle();
  if (error) fail("site settings", error);
  return data?.content ?? null;
}

export async function saveSiteSettings(content: unknown): Promise<void> {
  const { error } = await getAdminClient()
    .from("site_settings")
    .upsert({ id: "main", content: content as Json }, { onConflict: "id" });
  if (error) fail("save site settings", error);
}

// --- Projects ------------------------------------------------------------

export async function listProjects(): Promise<Project[]> {
  const { data, error } = await getAdminClient().from("projects").select("*").order("sort_order").order("created_at");
  if (error) fail("projects", error);
  return data.map(toProject);
}

export async function getProject(id: string): Promise<Project | null> {
  const { data, error } = await getAdminClient().from("projects").select("*").eq("id", id).maybeSingle();
  if (error) {
    if (isInvalidId(error)) return null;
    fail("project", error);
  }
  return data ? toProject(data) : null;
}

export async function createProject(input: ProjectInput): Promise<void> {
  const { error } = await getAdminClient().from("projects").insert(projectRow(input));
  if (error) fail("create project", error);
}

export async function updateProject(id: string, input: ProjectInput): Promise<void> {
  const { error } = await getAdminClient().from("projects").update(projectRow(input)).eq("id", id);
  if (error) fail("update project", error);
}

export async function deleteProject(id: string): Promise<void> {
  const { error } = await getAdminClient().from("projects").delete().eq("id", id);
  if (error) fail("delete project", error);
}

export const countProjects = () => count("projects");

// --- Blog posts ----------------------------------------------------------

/** Postgres unique_violation: the only unique column an editor can collide on is the slug. */
function blogWriteError(context: string, error: { code?: string; message: string }): never {
  if (error.code === "23505") throw new Error("Another post already uses that slug — choose a different one.");
  fail(context, error);
}

export async function listBlogPosts(): Promise<BlogPost[]> {
  const { data, error } = await getAdminClient()
    .from("blog_posts")
    .select("*")
    .order("published_on", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) fail("blog posts", error);
  return data.map(toBlogPost);
}

export async function getBlogPost(id: string): Promise<BlogPost | null> {
  const { data, error } = await getAdminClient().from("blog_posts").select("*").eq("id", id).maybeSingle();
  if (error) {
    if (isInvalidId(error)) return null;
    fail("blog post", error);
  }
  return data ? toBlogPost(data) : null;
}

export async function createBlogPost(input: BlogPostInput): Promise<void> {
  const { error } = await getAdminClient().from("blog_posts").insert(blogPostRow(input));
  if (error) blogWriteError("create blog post", error);
}

export async function updateBlogPost(id: string, input: BlogPostInput): Promise<void> {
  const { error } = await getAdminClient().from("blog_posts").update(blogPostRow(input)).eq("id", id);
  if (error) blogWriteError("update blog post", error);
}

export async function deleteBlogPost(id: string): Promise<void> {
  const { error } = await getAdminClient().from("blog_posts").delete().eq("id", id);
  if (error) fail("delete blog post", error);
}

export const countBlogPosts = () => count("blog_posts");

// --- Testimonials --------------------------------------------------------

export async function listTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await getAdminClient().from("testimonials").select("*").order("sort_order").order("created_at");
  if (error) fail("testimonials", error);
  return data.map(toTestimonial);
}

export async function getTestimonial(id: string): Promise<Testimonial | null> {
  const { data, error } = await getAdminClient().from("testimonials").select("*").eq("id", id).maybeSingle();
  if (error) {
    if (isInvalidId(error)) return null;
    fail("testimonial", error);
  }
  return data ? toTestimonial(data) : null;
}

export async function createTestimonial(input: TestimonialInput): Promise<void> {
  const { error } = await getAdminClient().from("testimonials").insert(testimonialRow(input));
  if (error) fail("create testimonial", error);
}

export async function updateTestimonial(id: string, input: TestimonialInput): Promise<void> {
  const { error } = await getAdminClient().from("testimonials").update(testimonialRow(input)).eq("id", id);
  if (error) fail("update testimonial", error);
}

export async function deleteTestimonial(id: string): Promise<void> {
  const { error } = await getAdminClient().from("testimonials").delete().eq("id", id);
  if (error) fail("delete testimonial", error);
}

export const countTestimonials = () => count("testimonials");

// --- FAQ -----------------------------------------------------------------

export async function listFaqs(): Promise<FaqItem[]> {
  const { data, error } = await getAdminClient().from("faq_items").select("*").order("sort_order").order("created_at");
  if (error) fail("faq", error);
  return data.map(toFaqItem);
}

export async function getFaq(id: string): Promise<FaqItem | null> {
  const { data, error } = await getAdminClient().from("faq_items").select("*").eq("id", id).maybeSingle();
  if (error) {
    if (isInvalidId(error)) return null;
    fail("faq entry", error);
  }
  return data ? toFaqItem(data) : null;
}

export async function createFaq(input: FaqInput): Promise<void> {
  const { error } = await getAdminClient().from("faq_items").insert(faqRow(input));
  if (error) fail("create faq entry", error);
}

export async function updateFaq(id: string, input: FaqInput): Promise<void> {
  const { error } = await getAdminClient().from("faq_items").update(faqRow(input)).eq("id", id);
  if (error) fail("update faq entry", error);
}

export async function deleteFaq(id: string): Promise<void> {
  const { error } = await getAdminClient().from("faq_items").delete().eq("id", id);
  if (error) fail("delete faq entry", error);
}

export const countFaqs = () => count("faq_items");

// --- Contact messages ----------------------------------------------------

/** All messages, newest first. With a filter, only the inbox or the archive, optionally searched. */
export async function listContactSubmissions(filter?: {
  archived: boolean;
  q?: string;
  /** Only this pipeline status. */
  status?: string;
  /** Only open leads with a follow-up on or before this YYYY-MM-DD. */
  dueBy?: string;
}): Promise<ContactSubmission[]> {
  let query = getAdminClient().from("contact_submissions").select("*");
  if (filter) {
    query = filter.archived ? query.not("archived_at", "is", null) : query.is("archived_at", null);
    if (filter.status) query = query.eq("status", filter.status);
    if (filter.dueBy) query = query.lte("follow_up_on", filter.dueBy).not("status", "in", "(won,lost)");
    const search = filter.q ? searchFilter(filter.q, ["name", "email", "message"]) : null;
    if (search) query = query.or(search);
  }
  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) fail("contact submissions", error);
  return data.map(toContactSubmission);
}

export async function setMessageRead(id: string, read: boolean): Promise<void> {
  const { error } = await getAdminClient().from("contact_submissions").update({ read_at: read ? new Date().toISOString() : null }).eq("id", id);
  if (error) fail("mark message read", error);
}

export async function setMessageArchived(id: string, archived: boolean): Promise<void> {
  const { error } = await getAdminClient().from("contact_submissions").update({ archived_at: archived ? new Date().toISOString() : null }).eq("id", id);
  if (error) fail("archive message", error);
}

/** Pipeline state of one lead; validated by the caller (apps/admin/src/lib/pipeline.ts). */
export async function updateLead(id: string, lead: { status: string; notes: string; followUpOn: string | null }): Promise<void> {
  const { error } = await getAdminClient()
    .from("contact_submissions")
    .update({ status: lead.status, notes: lead.notes, follow_up_on: lead.followUpOn })
    .eq("id", id);
  if (error) fail("update lead", error);
}

/** Open leads in the inbox whose follow-up is on or before `today` (YYYY-MM-DD). Throws while the pipeline migration is unapplied. */
export async function countDueFollowUps(today: string): Promise<number> {
  const { count, error } = await getAdminClient()
    .from("contact_submissions")
    // Not a HEAD request: those come back with an empty error message, and the caller needs it to spot the missing migration.
    .select("id", { count: "exact" })
    .limit(1)
    .is("archived_at", null)
    .lte("follow_up_on", today)
    .not("status", "in", "(won,lost)");
  if (error) fail("due follow-ups", error);
  return count ?? 0;
}

/** Unread messages still in the inbox, for the sidebar badge. */
export async function countUnreadMessages(): Promise<number> {
  const { count, error } = await getAdminClient()
    .from("contact_submissions")
    .select("*", { count: "exact", head: true })
    .is("read_at", null)
    .is("archived_at", null);
  if (error) fail("unread messages", error);
  return count ?? 0;
}

export async function deleteContactSubmission(id: string): Promise<void> {
  const { error } = await getAdminClient().from("contact_submissions").delete().eq("id", id);
  if (error) fail("delete contact submission", error);
}

export const countContactSubmissions = () => count("contact_submissions");

// --- Testimonial invites -----------------------------------------------------

/** Stores only the token's hash; the caller shows the link (with the raw token) once. */
export async function createTestimonialInvite(clientLabel: string, tokenHash: string): Promise<void> {
  const { error } = await getAdminClient().from("testimonial_invites").insert({ client_label: clientLabel, token_hash: tokenHash });
  if (error) fail("create testimonial invite", error);
}

export async function listTestimonialInvites(): Promise<TestimonialInvite[]> {
  const { data, error } = await getAdminClient()
    .from("testimonial_invites")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);
  if (error) fail("testimonial invites", error);
  return data.map(toTestimonialInvite);
}

export async function deleteTestimonialInvite(id: string): Promise<void> {
  const { error } = await getAdminClient().from("testimonial_invites").delete().eq("id", id);
  if (error) fail("delete testimonial invite", error);
}

// --- Newsletter ------------------------------------------------------------

export async function listNewsletterSubscribers(): Promise<NewsletterSubscriber[]> {
  const { data, error } = await getAdminClient()
    .from("newsletter_subscribers")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) fail("newsletter subscribers", error);
  return data.map(toNewsletterSubscriber);
}

/** Every app waitlist signup, newest first. Throws while the our-apps migration is unapplied. */
export async function listAppWaitlist(): Promise<AppWaitlistEntry[]> {
  const { data, error } = await getAdminClient().from("app_waitlist").select("*").order("created_at", { ascending: false });
  if (error) fail("app waitlist", error);
  return data.map(toAppWaitlistEntry);
}

export async function deleteAppWaitlistEntry(id: number): Promise<void> {
  const { error } = await getAdminClient().from("app_waitlist").delete().eq("id", id);
  if (error) fail("delete app waitlist entry", error);
}

export async function deleteNewsletterSubscriber(id: number): Promise<void> {
  const { error } = await getAdminClient().from("newsletter_subscribers").delete().eq("id", id);
  if (error) fail("delete newsletter subscriber", error);
}

// --- Admin users ---------------------------------------------------------

export async function getAdminUserByEmail(email: string): Promise<AdminUser | null> {
  const { data, error } = await getAdminClient()
    .from("admin_users")
    .select("*")
    .eq("email", email.trim().toLowerCase())
    .maybeSingle();
  if (error) fail("admin user", error);
  return data ? toAdminUser(data) : null;
}

/** Creates the admin, or resets their name/password if the email already exists. */
export async function upsertAdminUser(input: { email: string; name: string; passwordHash: string }): Promise<void> {
  const { error } = await getAdminClient()
    .from("admin_users")
    .upsert(
      { email: input.email.trim().toLowerCase(), name: input.name, password_hash: input.passwordHash },
      { onConflict: "email" },
    );
  if (error) fail("upsert admin user", error);
}

// --- Media ---------------------------------------------------------------

/** Stores an image in the public `media` bucket and returns its public URL. The caller picks the path and vets the file. */
export async function uploadMedia(path: string, bytes: ArrayBuffer, contentType: string): Promise<string> {
  const bucket = getAdminClient().storage.from("media");
  const { error } = await bucket.upload(path, bytes, { contentType, upsert: false });
  if (error) fail("upload media", error);
  return bucket.getPublicUrl(path).data.publicUrl;
}

// --- Analytics -----------------------------------------------------------

/** Aggregated page views since `days` days ago, computed in Postgres (see page_view_stats in the migrations). */
export async function getPageViewStats(days: number): Promise<PageViewStats> {
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  const { data, error } = await getAdminClient().rpc("page_view_stats", { since });
  if (error) fail("page view stats", error);
  const stats = data as unknown as PageViewStats;
  // Older page_view_stats (before the campaign migration) has no campaigns key.
  return { ...stats, campaigns: stats.campaigns ?? [] };
}

/** Chat questions since `days` ago. Throws while the chat-questions migration is unapplied (missing function). */
export async function getChatQuestionStats(days: number): Promise<ChatQuestionStats> {
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  const { data, error } = await getAdminClient().rpc("chat_question_stats", { since });
  if (error) fail("chat question stats", error);
  const s = data as unknown as {
    total: number;
    with_place: number;
    captured: number;
    recent: { question: string; showed_place: string | null; captured_lead: boolean; created_at: string }[];
  };
  return {
    total: s.total,
    withPlace: s.with_place,
    captured: s.captured,
    recent: s.recent.map((r) => ({ question: r.question, showedPlace: r.showed_place, capturedLead: r.captured_lead, createdAt: r.created_at })),
  };
}

// --- Backup restore --------------------------------------------------------

/**
 * Upserts backed-up rows by id. Non-destructive by design: rows in the backup
 * come back exactly as they were, and anything created since is left alone —
 * there's no transaction here, so a failure part-way never leaves data deleted.
 */
export async function restoreRecords(backup: {
  projects: (ProjectInput & { id: string })[];
  testimonials: (TestimonialInput & { id: string })[];
  faqs: (FaqInput & { id: string })[];
  blogPosts: (BlogPostInput & { id: string })[] | null;
}): Promise<void> {
  const db = getAdminClient();
  if (backup.projects.length) {
    const { error } = await db.from("projects").upsert(backup.projects.map((p) => ({ id: p.id, ...projectRow(p) })), { onConflict: "id" });
    if (error) fail("restore projects", error);
  }
  if (backup.testimonials.length) {
    const { error } = await db.from("testimonials").upsert(backup.testimonials.map((t) => ({ id: t.id, ...testimonialRow(t) })), { onConflict: "id" });
    if (error) fail("restore testimonials", error);
  }
  if (backup.faqs.length) {
    const { error } = await db.from("faq_items").upsert(backup.faqs.map((f) => ({ id: f.id, ...faqRow(f) })), { onConflict: "id" });
    if (error) fail("restore FAQ", error);
  }
  if (backup.blogPosts?.length) {
    const { error } = await db.from("blog_posts").upsert(backup.blogPosts.map((b) => ({ id: b.id, ...blogPostRow(b) })), { onConflict: "id" });
    if (error) fail("restore blog posts", error);
  }
}

// --- Admin users -----------------------------------------------------------

export interface AdminListing {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

/** Every admin login, without password hashes. */
export async function listAdminUsers(): Promise<AdminListing[]> {
  const { data, error } = await getAdminClient().from("admin_users").select("id, email, name, created_at").order("created_at");
  if (error) fail("admin users", error);
  return data.map((r) => ({ id: r.id, email: r.email, name: r.name, createdAt: new Date(r.created_at) }));
}

/** Insert, not upsert: adding an email that already exists must fail, not silently reset that admin's password. */
export async function createAdminUser(input: { email: string; name: string; passwordHash: string }): Promise<void> {
  const { error } = await getAdminClient()
    .from("admin_users")
    .insert({ email: input.email.trim().toLowerCase(), name: input.name, password_hash: input.passwordHash });
  if (error) {
    if (error.code === "23505") throw new Error("There's already an admin with that email.");
    fail("create admin user", error);
  }
}

export async function deleteAdminUser(id: string): Promise<void> {
  const { error } = await getAdminClient().from("admin_users").delete().eq("id", id);
  if (error) fail("delete admin user", error);
}

// --- Site content history --------------------------------------------------

const HISTORY_KEEP = 20;

export interface SiteContentVersion {
  id: number;
  replacedBy: string | null;
  replacedAt: Date;
}

/** Records a version that's about to be replaced, then trims to the newest HISTORY_KEEP. */
export async function archiveSiteSettings(content: unknown, replacedBy: string | null): Promise<void> {
  const db = getAdminClient();
  const { error } = await db.from("site_settings_history").insert({ content: content as Json, replaced_by: replacedBy });
  if (error) fail("archive site settings", error);

  const { data: old, error: listError } = await db
    .from("site_settings_history")
    .select("id")
    .order("replaced_at", { ascending: false })
    .order("id", { ascending: false })
    .range(HISTORY_KEEP, HISTORY_KEEP + 999);
  if (listError) fail("site settings history", listError);
  if (old.length) {
    const { error: pruneError } = await db.from("site_settings_history").delete().in("id", old.map((r) => r.id));
    if (pruneError) fail("prune site settings history", pruneError);
  }
}

/** Newest first, without the content itself (that's fetched only when restoring). */
export async function listSiteSettingsHistory(): Promise<SiteContentVersion[]> {
  const { data, error } = await getAdminClient()
    .from("site_settings_history")
    .select("id, replaced_by, replaced_at")
    .order("replaced_at", { ascending: false })
    .order("id", { ascending: false });
  if (error) fail("site settings history", error);
  return data.map((r) => ({ id: r.id, replacedBy: r.replaced_by, replacedAt: new Date(r.replaced_at) }));
}

export async function getSiteSettingsVersion(id: number): Promise<unknown | null> {
  const { data, error } = await getAdminClient().from("site_settings_history").select("content").eq("id", id).maybeSingle();
  if (error) fail("site settings version", error);
  return data?.content ?? null;
}
