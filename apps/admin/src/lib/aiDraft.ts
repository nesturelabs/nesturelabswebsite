/** Pure parts of the admin's AI writer: what the admin may ask for, how it's put to the model, and how a draft maps onto form fields. */
import { slugify } from "@nesturelabs/content/src/slug";

export const MAX_NOTES = 2000;
export const BLOG_CATEGORIES = ["web", "mobile", "ai", "cloud"] as const;

export type DraftKind = "blog" | "caseStudy";
export type DraftRequest =
  | { kind: "blog"; topic: string; notes: string }
  | { kind: "caseStudy"; title: string; summary: string; stack: string; result: string; notes: string };

type Raw = Partial<Record<"topic" | "notes" | "title" | "summary" | "stack" | "result", unknown>>;
const text = (v: unknown) => (typeof v === "string" ? v.trim() : null);

export function parseDraftRequest(kind: DraftKind, raw: Raw): { ok: true; value: DraftRequest } | { ok: false; error: string } {
  const notes = text(raw.notes ?? "");
  if (notes === null || notes.length > MAX_NOTES) return { ok: false, error: `Notes can be at most ${MAX_NOTES} characters.` };
  if (kind === "blog") {
    const topic = text(raw.topic);
    if (!topic || topic.length < 3 || topic.length > 500) return { ok: false, error: "Describe the topic in 3–500 characters." };
    return { ok: true, value: { kind, topic, notes } };
  }
  if (kind === "caseStudy") {
    const [title, summary, stack, result] = [raw.title, raw.summary, raw.stack ?? "", raw.result ?? ""].map(text);
    if (!title || !summary) return { ok: false, error: "Fill in the project's title and summary first." };
    if (title.length > 200 || summary.length > 2000 || stack === null || stack.length > 500 || result === null || result.length > 300) {
      return { ok: false, error: "The project's fields are too long to draft from." };
    }
    return { ok: true, value: { kind, title, summary, stack, result, notes } };
  }
  return { ok: false, error: "Unknown kind of draft." };
}

/** Each field as data in its own tag; "<" is escaped so typed text can't close a tag early. */
const tag = (name: string, value: string) => (value ? `<${name}>${value.replace(/</g, "&lt;")}</${name}>` : "");

export function draftPrompt(r: DraftRequest): string {
  const parts =
    r.kind === "blog"
      ? ["Write a blog post on this topic.", tag("topic", r.topic), tag("notes", r.notes)]
      : [
          "Write the case study for this project.",
          tag("title", r.title),
          tag("summary", r.summary),
          tag("stack", r.stack),
          tag("result", r.result),
          tag("notes", r.notes),
        ];
  return parts.filter(Boolean).join("\n");
}

export function fieldsFromDraft(kind: "blog", out: { title: string; excerpt: string; category: string; body: string }): Record<string, string>;
export function fieldsFromDraft(kind: "caseStudy", out: { body: string }): Record<string, string>;
export function fieldsFromDraft(kind: DraftKind, out: { title?: string; excerpt?: string; category?: string; body: string }): Record<string, string> {
  if (kind === "caseStudy") return { body: out.body.trim() };
  const title = (out.title ?? "").trim();
  const category = (BLOG_CATEGORIES as readonly string[]).includes(out.category ?? "") ? out.category! : "web";
  return { title, slug: slugify(title), category, excerpt: (out.excerpt ?? "").trim().slice(0, 300), body: out.body.trim() };
}
