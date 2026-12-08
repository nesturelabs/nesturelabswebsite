/** Turns a service/project title into a stable URL slug, e.g. "AI Solutions & Agents" -> "ai-solutions-agents". */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
