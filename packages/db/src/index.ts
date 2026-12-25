// Public entry point — safe for apps/web. Reads go through the publishable
// key, so RLS (supabase/migrations) limits them to published content.
// Secret-key operations live in "@nesturelabs/db/admin".
import { fail, getPublicClient } from "./client";
import { toBlogPost, toFaqItem, toProject, toTestimonial } from "./records";
import type { BlogPost, ChatQuestionInput, ContactInput, FaqItem, PageViewInput, Project, Testimonial } from "./records";

export type {
  AdminUser,
  CountRow,
  Device,
  PageViewInput,
  PageViewStats,
  BlogPost,
  BlogPostInput,
  ContactInput,
  ContactSubmission,
  FaqInput,
  FaqItem,
  NewsletterSubscriber,
  AppWaitlistEntry,
  ChatQuestionInput,
  ChatQuestionStats,
  Project,
  ProjectKind,
  TestimonialInvite,
  ProjectInput,
  Testimonial,
  TestimonialInput,
} from "./records";
export type { Database, Json } from "./database.types";

/** The CMS-edited site content JSON, or null if it has never been saved. */
export async function getPublishedSiteContent(): Promise<unknown> {
  const { data, error } = await getPublicClient()
    .from("site_settings")
    .select("content")
    .eq("id", "main")
    .maybeSingle();
  if (error) fail("site settings", error);
  return data?.content ?? null;
}

export async function listPublishedProjects(): Promise<Project[]> {
  const { data, error } = await getPublicClient()
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .order("created_at");
  if (error) fail("projects", error);
  return data.map(toProject);
}

export async function listPublishedBlogPosts(): Promise<BlogPost[]> {
  const { data, error } = await getPublicClient()
    .from("blog_posts")
    .select("*")
    .eq("published", true)
    .order("published_on", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) fail("blog posts", error);
  return data.map(toBlogPost);
}

export async function getPublishedBlogPost(slug: string): Promise<BlogPost | null> {
  const { data, error } = await getPublicClient()
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  if (error) fail("blog post", error);
  return data ? toBlogPost(data) : null;
}

export async function listPublishedTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await getPublicClient()
    .from("testimonials")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .order("created_at");
  if (error) fail("testimonials", error);
  return data.map(toTestimonial);
}

export async function listPublishedFaqs(): Promise<FaqItem[]> {
  const { data, error } = await getPublicClient()
    .from("faq_items")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .order("created_at");
  if (error) fail("faq", error);
  return data.map(toFaqItem);
}

/** Insert-only: the publishable key can submit messages but never read them back. */
export async function submitContactMessage(input: ContactInput): Promise<void> {
  const { error } = await getPublicClient()
    .from("contact_submissions")
    .insert({ name: input.name, email: input.email, message: input.message, source: input.source ?? "website" });
  if (error) fail("contact submission", error);
}

/**
 * Insert-only, like contact messages. An address that is already on the list hits the unique index;
 * that counts as success, so the form never reveals whether someone is subscribed.
 */
export async function subscribeToNewsletter(email: string, source: string): Promise<void> {
  const { error } = await getPublicClient().from("newsletter_subscribers").insert({ email, source });
  if (error && error.code !== "23505") fail("newsletter signup", error);
}

/** Adds an address to one app's "notify me" list. Signing up twice counts as success. */
export async function joinAppWaitlist(app: string, email: string): Promise<void> {
  const { error } = await getPublicClient().from("app_waitlist").insert({ app, email });
  if (error && error.code !== "23505") fail("app waitlist signup", error);
}

/** Who a testimonial invite link is for, or null if it is unknown, used or expired (see submit_testimonial in the migrations). */
export async function getTestimonialInviteLabel(token: string): Promise<string | null> {
  const { data, error } = await getPublicClient().rpc("testimonial_invite_label", { token });
  if (error) fail("testimonial invite", error);
  return data;
}

/** Saves an unpublished testimonial and uses up the invite. False when the link is unknown, used or expired. */
export async function submitTestimonial(
  token: string,
  t: { quote: string; clientName: string; role: string; company: string; rating: number },
): Promise<boolean> {
  const { data, error } = await getPublicClient().rpc("submit_testimonial", {
    token,
    quote: t.quote,
    client_name: t.clientName,
    role: t.role,
    company: t.company,
    rating: t.rating,
  });
  if (error) fail("submit testimonial", error);
  return data;
}

/** Insert-only, like contact messages: the publishable key can record a view but never read views back. */
/** Logs one chat question. Insert-only; the caller treats a failure as a side effect, never a reason to stop the chat. */
export async function recordChatQuestion(input: ChatQuestionInput): Promise<void> {
  const { error } = await getPublicClient()
    .from("chat_questions")
    .insert({ question: input.question, showed_place: input.showedPlace, captured_lead: input.capturedLead });
  if (error) fail("chat question", error);
}

export async function recordPageView(input: PageViewInput): Promise<void> {
  const row = {
    path: input.path,
    referrer_host: input.referrerHost,
    country: input.country,
    device: input.device,
    is_entry: input.isEntry,
  };
  // campaign_tag only when there is one, so untagged views keep inserting before the campaign migration runs;
  // a tagged view that hits the missing column is retried without its tag rather than lost.
  const insert = (r: typeof row & { campaign_tag?: string }) => getPublicClient().from("page_views").insert(r);
  let { error } = await insert(input.campaignTag ? { ...row, campaign_tag: input.campaignTag } : row);
  if (error && input.campaignTag && /campaign_tag|schema cache/i.test(error.message)) ({ error } = await insert(row));
  if (error) fail("page view", error);
}
