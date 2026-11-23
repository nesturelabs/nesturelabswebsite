// Public entry point — safe for apps/web. Reads go through the publishable
// key, so RLS (supabase/migrations) limits them to published content.
// Secret-key operations live in "@nesturelabs/db/admin".
import { fail, getPublicClient } from "./client";
import { toFaqItem, toProject, toTestimonial } from "./records";
import type { ContactInput, FaqItem, Project, Testimonial } from "./records";

export type {
  AdminUser,
  ContactInput,
  ContactSubmission,
  FaqInput,
  FaqItem,
  Project,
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
