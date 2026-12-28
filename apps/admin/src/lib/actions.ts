"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { defaultSiteContent, mergeTranslations, parseScreenshots, siteContentSchema, slugify, storeLink, type SiteContent } from "@nesturelabs/content";
import * as db from "@nesturelabs/db/admin";
import type { ProjectInput } from "@nesturelabs/db";
import { auth, signIn } from "@/auth";
import { checkNewPassword, checkPassword } from "@/lib/password";
import { checkImage, imageExtension } from "@/lib/media";
import { backupSchema, MAX_BACKUP_BYTES } from "@/lib/backup";
import { parseLeadUpdate, type LeadUpdate } from "@/lib/pipeline";
import { parseDraftRequest, type DraftKind } from "@/lib/aiDraft";
import { writeDraft } from "@/lib/aiWriter";
import { translate } from "@/lib/translator";
import type { ToTranslate, Translated } from "@/lib/translate";

async function requireAuth() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
}

const storeUrlField = z
  .string()
  .optional()
  .transform((v) => v?.trim() ?? "")
  .refine((v) => !v || storeLink(v) !== null, "Store links must be https:// links.")
  .transform((v) => v || null);

const projectSchema = z.object({
  title: z.string().min(1),
  sector: z.string().min(1),
  category: z.enum(["web", "mobile", "ai", "cloud"]),
  summary: z.string().min(1),
  stack: z.string().transform((s) => s.split(",").map((v) => v.trim()).filter(Boolean)),
  result: z.string().optional(),
  imageUrl: z.string().optional(),
  liveUrl: z.string().optional(),
  body: z.string().optional(),
  kind: z.enum(["client", "product"]).default("client"),
  playStoreUrl: storeUrlField,
  appStoreUrl: storeUrlField,
  screenshots: z
    .string()
    .optional()
    .transform((v, ctx) => {
      const r = parseScreenshots(v ?? "");
      if (!r.ok) {
        ctx.addIssue({ code: "custom", message: r.error });
        return z.NEVER;
      }
      return r.value;
    }),
  order: z.coerce.number().default(0),
  published: z.coerce.boolean().default(true),
});

const CASE_STUDY_MIGRATION = "supabase/migrations/20261225000000_case_studies_and_newsletter.sql";
const APPS_MIGRATION = "supabase/migrations/20261228000000_our_apps.sql";
const missingColumn = (err: unknown) => /schema cache|does not exist/i.test((err as Error).message);

export async function saveProject(id: string | null, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData.entries());
  const data = projectSchema.parse({ ...raw, published: formData.get("published") === "on" });

  const write = (d: ProjectInput) => (id ? db.updateProject(id, d) : db.createProject(d));
  // Newest migration first: drop the columns it adds, then the case-study ones, keeping whatever exists.
  const noApps = { ...data, playStoreUrl: undefined, appStoreUrl: undefined, screenshots: undefined };
  try {
    await write(data);
  } catch (err) {
    if (!missingColumn(err)) throw err;
    if (data.playStoreUrl || data.appStoreUrl || data.screenshots.length) {
      throw new Error(`Store links and screenshots can't be saved until ${APPS_MIGRATION} is applied.`);
    }
    try {
      await write(noApps);
    } catch (err2) {
      if (!missingColumn(err2)) throw err2;
      // Before the case-study migration the body and kind columns are missing; defaults can simply be left out.
      if (data.body?.trim() || data.kind === "product") {
        throw new Error(`Case study text and "Our product" can't be saved until ${CASE_STUDY_MIGRATION} is applied.`);
      }
      await write({ ...noApps, body: undefined, kind: undefined });
    }
  }
  revalidatePath("/projects");
  redirect("/projects");
}

export async function removeNewsletterSubscriber(id: number) {
  await requireAuth();
  await db.deleteNewsletterSubscriber(id);
  revalidatePath("/newsletter");
}

export async function removeAppWaitlistEntry(id: number) {
  await requireAuth();
  await db.deleteAppWaitlistEntry(id);
  revalidatePath("/newsletter");
}

export async function deleteProject(id: string) {
  await requireAuth();
  await db.deleteProject(id);
  revalidatePath("/projects");
}

const testimonialSchema = z.object({
  quote: z.string().min(1),
  clientName: z.string().min(1),
  role: z.string().min(1),
  company: z.string().min(1),
  rating: z.coerce.number().min(1).max(5).default(5),
  avatarUrl: z.string().optional(),
  order: z.coerce.number().default(0),
  published: z.coerce.boolean().default(true),
});

/** Edit and approve only: testimonials are written by clients through invite links, never created here. */
export async function saveTestimonial(id: string, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData.entries());
  const data = testimonialSchema.parse({ ...raw, published: formData.get("published") === "on" });
  await db.updateTestimonial(id, data);
  revalidatePath("/testimonials");
  redirect("/testimonials");
}

export type InviteState = { link?: string; error?: string } | undefined;

/** Creates a one-time testimonial link for a client. The token is shown once and only its hash is stored. */
export async function createTestimonialInvite(_prev: InviteState, formData: FormData): Promise<InviteState> {
  await requireAuth();
  const clientLabel = String(formData.get("clientLabel") ?? "").trim();
  if (!clientLabel || clientLabel.length > 120) return { error: "Enter who the link is for (up to 120 characters)." };
  const token = randomBytes(32).toString("base64url");
  try {
    await db.createTestimonialInvite(clientLabel, createHash("sha256").update(token).digest("hex"));
  } catch (err) {
    if (/schema cache|does not exist/i.test((err as Error).message)) {
      return { error: `Invites need ${CASE_STUDY_MIGRATION} to be applied first.` };
    }
    throw err;
  }
  revalidatePath("/testimonials");
  // The admin lives under /admin on the site's own domain, so the request host is the site's host.
  const h = await headers();
  return { link: `${h.get("x-forwarded-proto") ?? "https"}://${h.get("host")}/testimonial/${token}` };
}

export async function revokeTestimonialInvite(id: string) {
  await requireAuth();
  await db.deleteTestimonialInvite(id);
  revalidatePath("/testimonials");
}

export async function deleteTestimonial(id: string) {
  await requireAuth();
  await db.deleteTestimonial(id);
  revalidatePath("/testimonials");
}

const faqSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
  order: z.coerce.number().default(0),
  published: z.coerce.boolean().default(true),
});

export async function saveFaq(id: string | null, formData: FormData) {
  await requireAuth();
  const raw = Object.fromEntries(formData.entries());
  const data = faqSchema.parse({ ...raw, published: formData.get("published") === "on" });

  if (id) {
    await db.updateFaq(id, data);
  } else {
    await db.createFaq(data);
  }
  revalidatePath("/faq");
  redirect("/faq");
}

export async function deleteFaq(id: string) {
  await requireAuth();
  await db.deleteFaq(id);
  revalidatePath("/faq");
}

export async function deleteMessage(id: string) {
  await requireAuth();
  await db.deleteContactSubmission(id);
  revalidatePath("/messages");
}

/** Every write to site content goes through here, so each one leaves the version it replaced in history. */
async function saveSiteContent(content: SiteContent, replacedBy: string | null) {
  const current = await db.getSiteSettings();
  if (current && JSON.stringify(current) !== JSON.stringify(content)) {
    try {
      await db.archiveSiteSettings(current, replacedBy);
    } catch (err) {
      // Before the history migration runs there's nowhere to keep it; saving must still work.
      if (!/schema cache|does not exist/i.test((err as Error).message)) throw err;
    }
  }
  await db.saveSiteSettings(content);
}

/** The Sinhala page owns the translations: a content save from elsewhere must not overwrite them with older ones. */
async function withStoredTranslations(content: SiteContent): Promise<SiteContent> {
  const stored = siteContentSchema.safeParse(await db.getSiteSettings());
  return stored.success ? { ...content, translations: stored.data.translations } : content;
}

export async function updateSiteSettings(formData: FormData) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  const raw = formData.get("content");
  if (typeof raw !== "string") throw new Error("Missing content payload");

  // Reject content the public site can't render: it would otherwise silently
  // fall back to the defaults the moment this save went live.
  const parsed = siteContentSchema.safeParse(JSON.parse(raw));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new Error(`Site content is invalid at "${issue.path.join(".")}": ${issue.message}`);
  }
  await saveSiteContent(await withStoredTranslations(parsed.data), session.user.email ?? null);
  revalidatePath("/settings");
}

export type PasswordState = { ok?: true; error?: string } | undefined;

export async function changePassword(_prev: PasswordState, formData: FormData): Promise<PasswordState> {
  const session = await auth();
  const email = session?.user?.email;
  if (!email) return { error: "Your session has expired. Sign in again." };

  const current = String(formData.get("current") ?? "");
  const next = String(formData.get("next") ?? "");
  const problem = checkNewPassword(current, next, String(formData.get("confirm") ?? ""));
  if (problem) return { error: problem };

  try {
    const user = await db.getAdminUserByEmail(email);
    if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
      return { error: "Your current password is incorrect." };
    }
    await db.upsertAdminUser({ email: user.email, name: user.name, passwordHash: await bcrypt.hash(next, 12) });
  } catch {
    return { error: "Couldn't update your password right now. Try again in a moment." };
  }
  // The new password ends every session, this one included, so sign this browser back in.
  // If that fails the password is still changed, and the next click asks them to log in.
  await signIn("credentials", { email, password: next, redirect: false }).catch(() => {});
  return { ok: true };
}

const blogPostSchema = z.object({
  title: z.string().trim().min(1, "Give the post a title."),
  slug: z.string().trim(),
  category: z.enum(["web", "mobile", "ai", "cloud"]),
  excerpt: z.string().trim(),
  body: z.string(),
  coverImageUrl: z.string().trim().optional(),
  publishedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a publish date."),
});

/** On failure the submitted values come back too: React resets a form's fields once its action returns, so they're needed to put the editor's text back. */
export type BlogFormState = { error: string; values: Record<string, string> } | undefined;

/** Returns an error instead of throwing: a taken slug or a missing title is an editing mistake, shown inline. */
export async function saveBlogPost(id: string | null, _prev: BlogFormState, formData: FormData): Promise<BlogFormState> {
  const values = Object.fromEntries([...formData.entries()].map(([k, v]) => [k, String(v)]));
  const fail = (error: string): BlogFormState => ({ error, values });

  // Not requireAuth(): throwing would swap the form for an error page and lose a
  // post someone may have spent an hour writing.
  if (!(await auth())?.user) return fail("Your session has expired. Sign in again in another tab, then save.");
  const parsed = blogPostSchema.safeParse(values);
  if (!parsed.success) return fail(parsed.error.issues[0].message);

  // A blank slug is derived from the title; a typed one is normalised the same way.
  const slug = slugify(parsed.data.slug || parsed.data.title);
  if (!slug) return fail("The slug needs at least one letter or number.");

  const input = { ...parsed.data, slug, published: values.published === "on" };
  try {
    if (id) {
      await db.updateBlogPost(id, input);
    } else {
      await db.createBlogPost(input);
    }
  } catch (err) {
    return fail(err instanceof Error ? err.message : "Couldn't save the post. Try again.");
  }
  revalidatePath("/blog");
  redirect("/blog");
}

export async function deleteBlogPost(id: string) {
  await requireAuth();
  await db.deleteBlogPost(id);
  revalidatePath("/blog");
}

export type UploadResult = { url: string } | { error: string };

export async function uploadImage(formData: FormData): Promise<UploadResult> {
  if (!(await auth())?.user) return { error: "Your session has expired. Sign in again." };

  const file = formData.get("file");
  if (!(file instanceof File)) return { error: "Choose an image to upload." };
  const problem = checkImage(file);
  if (problem) return { error: problem };
  const ext = imageExtension(file.type);

  // The stored name is ours, never the uploader's: no path tricks, no collisions, no leaked filenames.
  const now = new Date();
  const path = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${ext}`;
  try {
    return { url: await db.uploadMedia(path, await file.arrayBuffer(), file.type) };
  } catch {
    return { error: "Couldn't upload the image right now. Try again in a moment." };
  }
}

export type RestoreState = { ok?: string; error?: string } | undefined;

/** Restores a backup from /backup/download. Upserts by id (see restoreRecords): nothing created since the backup is removed. */
export async function restoreBackup(_prev: RestoreState, formData: FormData): Promise<RestoreState> {
  const session = await auth();
  if (!session?.user) return { error: "Your session has expired. Sign in again." };
  if (formData.get("confirm") !== "on") return { error: "Tick the box to confirm you want to restore." };

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a backup file." };
  if (file.size > MAX_BACKUP_BYTES) return { error: "That file is too large to be a backup from this site." };

  let raw: unknown;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    return { error: "That file isn't valid JSON." };
  }
  const parsed = backupSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { error: `That isn't a valid backup (${issue.path.join(".") || "file"}: ${issue.message}).` };
  }

  const b = parsed.data;
  try {
    // A backup made before there was any Sinhala has none: restoring it must not delete what has been translated since.
    if (b.siteContent) {
      const content = Object.keys(b.siteContent.translations.si).length ? b.siteContent : await withStoredTranslations(b.siteContent);
      await saveSiteContent(content, session.user.email ?? null);
    }
    await db.restoreRecords({ projects: b.projects, testimonials: b.testimonials, faqs: b.faqs, blogPosts: b.blogPosts });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Restore failed part-way. Nothing was deleted; try again." };
  }
  revalidatePath("/", "layout");
  const parts = [
    b.siteContent && "site content",
    `${b.projects.length} projects`,
    `${b.testimonials.length} testimonials`,
    `${b.faqs.length} FAQ entries`,
    b.blogPosts && `${b.blogPosts.length} blog posts`,
  ].filter(Boolean);
  return { ok: `Restored ${parts.join(", ")} from the backup of ${b.exportedAt.slice(0, 10)}.` };
}

export type AdminFormState = { ok?: string; error?: string } | undefined;

const newAdminSchema = z.object({
  name: z.string().trim().min(1, "Give the new admin a name."),
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
});

export async function addAdminUser(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  if (!(await auth())?.user) return { error: "Your session has expired. Sign in again." };
  const parsed = newAdminSchema.safeParse({ name: formData.get("name"), email: formData.get("email") });
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const password = String(formData.get("password") ?? "");
  const problem = checkPassword(password, String(formData.get("confirm") ?? ""));
  if (problem) return { error: problem };

  try {
    await db.createAdminUser({ ...parsed.data, passwordHash: await bcrypt.hash(password, 12) });
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Couldn't add the admin. Try again." };
  }
  revalidatePath("/account");
  return { ok: `${parsed.data.email} can now sign in. Share the password with them privately.` };
}

export async function removeAdminUser(_prev: AdminFormState, formData: FormData): Promise<AdminFormState> {
  const email = (await auth())?.user?.email?.toLowerCase();
  if (!email) return { error: "Your session has expired. Sign in again." };
  const id = String(formData.get("id") ?? "");

  try {
    const admins = await db.listAdminUsers();
    const target = admins.find((a) => a.id === id);
    if (!target) return { error: "That admin no longer exists." };
    if (target.email === email) return { error: "You can't remove your own login. Ask another admin to do it." };
    // shortcut: check-then-delete isn't atomic, so two admins removing each other at the same moment could leave none — recover with `npm run db:seed`.
    if (admins.length <= 1) return { error: "You can't remove the last admin." };
    await db.deleteAdminUser(id);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Couldn't remove the admin. Try again." };
  }
  revalidatePath("/account");
  return { ok: "Admin removed." };
}

export async function markMessageRead(id: string, read: boolean) {
  await requireAuth();
  await db.setMessageRead(id, read);
  revalidatePath("/", "layout"); // the sidebar's unread badge too
}

export async function archiveMessage(id: string, archived: boolean) {
  await requireAuth();
  await db.setMessageArchived(id, archived);
  revalidatePath("/", "layout");
}

export type LeadState = { error?: string; ok?: boolean; values?: Partial<Record<keyof LeadUpdate, string>> } | undefined;

/** Saves a lead's status, notes and follow-up date. Returns what was typed with the error so a refused save doesn't wipe the notes. */
export async function saveLead(id: string, _prev: LeadState, form: FormData): Promise<LeadState> {
  await requireAuth();
  const raw = { status: form.get("status"), notes: form.get("notes"), followUpOn: form.get("followUpOn") };
  const values = { status: String(raw.status ?? ""), notes: String(raw.notes ?? ""), followUpOn: String(raw.followUpOn ?? "") };
  const parsed = parseLeadUpdate(raw);
  if (!parsed.ok) return { error: parsed.error, values };
  try {
    await db.updateLead(id, parsed.value);
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Couldn't save. Try again.", values };
  }
  revalidatePath("/messages");
  return { ok: true };
}

/** Puts an earlier version back. It goes through saveSiteContent, so the version it replaces is kept and this can be undone too. */
export async function restoreSiteVersion(id: number) {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  const content = await db.getSiteSettingsVersion(id);
  if (!content) throw new Error("That version no longer exists.");
  // Old versions are re-validated: an older shape gains the new fields' defaults, anything unrenderable is refused.
  const parsed = siteContentSchema.safeParse(content);
  if (!parsed.success) throw new Error("That version can't be restored: it doesn't match the current content format.");
  await saveSiteContent(parsed.data, session.user.email ?? null);
  revalidatePath("/", "layout");
  redirect(`/settings?restored=${id}`);
}

export type DraftResult = { error: string } | { fields: Record<string, string> };

/** An AI draft for the blog or case-study form. Fills the form only: nothing is saved until the editor saves. */
export async function draftWithAi(kind: DraftKind, input: Record<string, string>): Promise<DraftResult> {
  await requireAuth();
  const req = parseDraftRequest(kind, input);
  if (!req.ok) return { error: req.error };
  const parsed = siteContentSchema.safeParse(await db.getSiteSettings().catch(() => null));
  const content = parsed.success ? parsed.data : defaultSiteContent;
  const result = await writeDraft(req.value, {
    name: content.company.name,
    location: content.company.location,
    services: content.services.map((s) => s.title),
  });
  return result.ok ? { fields: result.fields } : { error: result.error };
}

const toTranslate = z.object({ path: z.string().max(200), en: z.string().max(10_000) });

export async function translateBatch(items: ToTranslate[]): Promise<{ ok: true; translations: Translated[] } | { ok: false; error: string }> {
  await requireAuth();
  const parsed = z.array(toTranslate).min(1).max(40).safeParse(items);
  if (!parsed.success) return { ok: false, error: "Nothing to translate." };
  const content = siteContentSchema.safeParse(await db.getSiteSettings().catch(() => null));
  return translate(parsed.data, content.success ? content.data.company.name : defaultSiteContent.company.name);
}

export async function saveTranslations(edits: { path: string; en: string; si: string }[]): Promise<{ error?: string }> {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  const parsed = z.array(toTranslate.extend({ si: z.string().max(20_000) })).max(3000).safeParse(edits);
  if (!parsed.success) return { error: "One of the translations is too long to save." };
  try {
    const stored = await db.getSiteSettings();
    const current = stored ? siteContentSchema.safeParse(stored) : null;
    // Saving over content that doesn't parse would replace it with the defaults.
    if (current && !current.success) return { error: "The saved site content has a problem. Open Site Content and save it first." };
    const content = current?.data ?? defaultSiteContent;
    await saveSiteContent({ ...content, translations: mergeTranslations(content, parsed.data) }, session.user.email ?? null);
  } catch (err) {
    console.error("[translations]", (err as Error).message);
    return { error: "Could not save. Your text is still here; try again." };
  }
  revalidatePath("/sinhala");
  return {};
}
