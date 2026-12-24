/** Turns a title into a stable URL slug, e.g. "AI Solutions & Agents" -> "ai-solutions-and-agents". Also the rule the blog_posts migration copies. */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
