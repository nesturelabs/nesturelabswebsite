import type { Database } from "./database.types";

type Tables = Database["public"]["Tables"];
type Row<T extends keyof Tables> = Tables[T]["Row"];
type Insert<T extends keyof Tables> = Tables[T]["Insert"];

// The apps work with camelCase records (and `order`, which is reserved in
// SQL); the database uses snake_case columns and `sort_order`.

export interface Project {
  id: string;
  title: string;
  sector: string;
  category: string;
  summary: string;
  stack: string[];
  result: string | null;
  imageUrl: string | null;
  liveUrl: string | null;
  /** Markdown case study, shown at /portfolio/[slug]; "" when there is none. */
  body: string;
  kind: ProjectKind;
  /** Store links and screenshots, for our own apps at /apps. */
  playStoreUrl: string | null;
  appStoreUrl: string | null;
  screenshots: string[];
  order: number;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/** Work done for a client, or one of our own products. */
export type ProjectKind = "client" | "product";

export interface ProjectInput {
  title: string;
  sector: string;
  category: string;
  summary: string;
  stack: string[];
  result?: string | null;
  imageUrl?: string | null;
  liveUrl?: string | null;
  /** body and kind are left out of the write when undefined, so saves work before the case-study migration adds them. */
  body?: string;
  kind?: ProjectKind;
  /** Left out of the write when undefined, so saves work before the our-apps migration adds them. */
  playStoreUrl?: string | null;
  appStoreUrl?: string | null;
  screenshots?: string[];
  order: number;
  published: boolean;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  body: string;
  coverImageUrl: string | null;
  /** YYYY-MM-DD, as stored — a calendar date with no time zone to shift it. */
  publishedOn: string;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface BlogPostInput {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  body: string;
  coverImageUrl?: string | null;
  publishedOn: string;
  published: boolean;
}

export interface Testimonial {
  id: string;
  quote: string;
  clientName: string;
  role: string;
  company: string;
  rating: number;
  avatarUrl: string | null;
  order: number;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TestimonialInput {
  quote: string;
  clientName: string;
  role: string;
  company: string;
  rating: number;
  avatarUrl?: string | null;
  order: number;
  published: boolean;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  order: number;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface FaqInput {
  question: string;
  answer: string;
  order: number;
  published: boolean;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  message: string;
  source: string;
  createdAt: Date;
  readAt: Date | null;
  archivedAt: Date | null;
  /** Lead pipeline: new | contacted | quoted | won | lost. */
  status: string;
  /** Private admin notes. */
  notes: string;
  /** YYYY-MM-DD follow-up reminder, or null. */
  followUpOn: string | null;
}

export interface ContactInput {
  name: string;
  email: string;
  message: string;
  source?: string;
}

export interface AppWaitlistEntry {
  id: number;
  /** The app's case-study slug. */
  app: string;
  email: string;
  createdAt: Date;
}

export function toAppWaitlistEntry(r: Row<"app_waitlist">): AppWaitlistEntry {
  return { id: r.id, app: r.app, email: r.email, createdAt: new Date(r.created_at) };
}

export interface NewsletterSubscriber {
  id: number;
  email: string;
  source: string;
  createdAt: Date;
}

export function toNewsletterSubscriber(r: Row<"newsletter_subscribers">): NewsletterSubscriber {
  return { id: r.id, email: r.email, source: r.source, createdAt: new Date(r.created_at) };
}

export interface TestimonialInvite {
  id: string;
  clientLabel: string;
  createdAt: Date;
  expiresAt: Date;
  usedAt: Date | null;
}

export function toTestimonialInvite(r: Row<"testimonial_invites">): TestimonialInvite {
  return {
    id: r.id,
    clientLabel: r.client_label,
    createdAt: new Date(r.created_at),
    expiresAt: new Date(r.expires_at),
    usedAt: r.used_at ? new Date(r.used_at) : null,
  };
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

/** Blank optional form fields are stored as NULL, not "". */
function optional(value: string | null | undefined): string | null {
  return value?.trim() || null;
}

export function toProject(r: Row<"projects">): Project {
  return {
    id: r.id,
    title: r.title,
    sector: r.sector,
    category: r.category,
    summary: r.summary,
    stack: r.stack,
    result: r.result,
    imageUrl: r.image_url,
    liveUrl: r.live_url,
    // undefined until the case-study migration has run.
    body: r.body ?? "",
    kind: r.kind === "product" ? "product" : "client",
    // undefined until the our-apps migration has run.
    playStoreUrl: r.play_store_url ?? null,
    appStoreUrl: r.app_store_url ?? null,
    screenshots: r.screenshots ?? [],
    order: r.sort_order,
    published: r.published,
    createdAt: new Date(r.created_at),
    updatedAt: new Date(r.updated_at),
  };
}

export function projectRow(i: ProjectInput): Insert<"projects"> {
  return {
    title: i.title,
    sector: i.sector,
    category: i.category,
    summary: i.summary,
    stack: i.stack,
    result: optional(i.result),
    image_url: optional(i.imageUrl),
    live_url: optional(i.liveUrl),
    ...(i.body !== undefined && { body: i.body }),
    ...(i.kind !== undefined && { kind: i.kind }),
    ...(i.playStoreUrl !== undefined && { play_store_url: optional(i.playStoreUrl) }),
    ...(i.appStoreUrl !== undefined && { app_store_url: optional(i.appStoreUrl) }),
    ...(i.screenshots !== undefined && { screenshots: i.screenshots }),
    sort_order: i.order,
    published: i.published,
  };
}

export function toBlogPost(r: Row<"blog_posts">): BlogPost {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    category: r.category,
    excerpt: r.excerpt,
    body: r.body,
    coverImageUrl: r.cover_image_url,
    publishedOn: r.published_on,
    published: r.published,
    createdAt: new Date(r.created_at),
    updatedAt: new Date(r.updated_at),
  };
}

export function blogPostRow(i: BlogPostInput): Insert<"blog_posts"> {
  return {
    slug: i.slug,
    title: i.title,
    category: i.category,
    excerpt: i.excerpt,
    body: i.body,
    cover_image_url: optional(i.coverImageUrl),
    published_on: i.publishedOn,
    published: i.published,
  };
}

export function toTestimonial(r: Row<"testimonials">): Testimonial {
  return {
    id: r.id,
    quote: r.quote,
    clientName: r.client_name,
    role: r.role,
    company: r.company,
    rating: r.rating,
    avatarUrl: r.avatar_url,
    order: r.sort_order,
    published: r.published,
    createdAt: new Date(r.created_at),
    updatedAt: new Date(r.updated_at),
  };
}

export function testimonialRow(i: TestimonialInput): Insert<"testimonials"> {
  return {
    quote: i.quote,
    client_name: i.clientName,
    role: i.role,
    company: i.company,
    rating: i.rating,
    avatar_url: optional(i.avatarUrl),
    sort_order: i.order,
    published: i.published,
  };
}

export function toFaqItem(r: Row<"faq_items">): FaqItem {
  return {
    id: r.id,
    question: r.question,
    answer: r.answer,
    order: r.sort_order,
    published: r.published,
    createdAt: new Date(r.created_at),
    updatedAt: new Date(r.updated_at),
  };
}

export function faqRow(i: FaqInput): Insert<"faq_items"> {
  return { question: i.question, answer: i.answer, sort_order: i.order, published: i.published };
}

export function toContactSubmission(r: Row<"contact_submissions">): ContactSubmission {
  return {
    id: r.id,
    name: r.name,
    email: r.email,
    message: r.message,
    source: r.source,
    createdAt: new Date(r.created_at),
    // undefined until the inbox migration has run, so treat a missing column as "not set".
    readAt: r.read_at ? new Date(r.read_at) : null,
    archivedAt: r.archived_at ? new Date(r.archived_at) : null,
    // Defaults until the lead pipeline migration has run.
    status: r.status ?? "new",
    notes: r.notes ?? "",
    followUpOn: r.follow_up_on ?? null,
  };
}

export function toAdminUser(r: Row<"admin_users">): AdminUser {
  return {
    id: r.id,
    email: r.email,
    name: r.name,
    passwordHash: r.password_hash,
    createdAt: new Date(r.created_at),
    updatedAt: new Date(r.updated_at),
  };
}

export type Device = "mobile" | "tablet" | "desktop";

/** One page view, already stripped of anything identifying by the caller. */
export interface PageViewInput {
  path: string;
  referrerHost: string | null;
  country: string | null;
  device: Device;
  isEntry: boolean;
  /** From the landing URL's ?from= (entry views only); names a post or ad, never a person. */
  campaignTag: string | null;
}

/** One chat request: the visitor's latest question, already scrubbed of contact details. Nothing else about them. */
export interface ChatQuestionInput {
  question: string;
  /** The place show_on_site sent during that request, else null. */
  showedPlace: string | null;
  capturedLead: boolean;
}

export interface ChatQuestionStats {
  total: number;
  withPlace: number;
  captured: number;
  recent: { question: string; showedPlace: string | null; capturedLead: boolean; createdAt: string }[];
}

export interface CountRow {
  label: string;
  count: number;
}

/** What page_view_stats() returns. `daily` omits days with no traffic. */
export interface PageViewStats {
  visits: number;
  views: number;
  daily: { day: string; visits: number; views: number }[];
  pages: CountRow[];
  referrers: CountRow[];
  countries: CountRow[];
  devices: CountRow[];
  /** Entry visits per campaign tag (label = tag), top 20. */
  campaigns: CountRow[];
}

/**
 * A PostgREST `or` filter matching `q` in any of `columns`, or null if nothing
 * searchable is left. The search box is free text: commas, parentheses, quotes
 * and backslashes are filter syntax there, and % and * are wildcards, so they're
 * dropped rather than letting typed text reshape the query.
 */
export function searchFilter(q: string, columns: string[]): string | null {
  const term = q.replace(/[,()"'\\%*]/g, " ").trim().slice(0, 100);
  if (!term) return null;
  return columns.map((c) => `${c}.ilike.%${term}%`).join(",");
}
