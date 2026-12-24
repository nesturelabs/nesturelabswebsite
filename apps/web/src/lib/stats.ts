import type { Stat } from "@nesturelabs/content";

type StatData = { projects: { kind?: "client" | "product"; stack: string[] }[]; blogPosts: number; year: number };

/**
 * The value a stat shows. With `auto` off it's the typed value; otherwise a live count, with the typed
 * value kept as a suffix (e.g. "+"). "years" needs a valid `since` year and falls back to the typed value without one.
 */
export function statValue(stat: Stat, data: StatData): string {
  const count = (): number | null => {
    switch (stat.auto) {
      case "projects":
        return data.projects.length;
      case "clientProjects":
        return data.projects.filter((p) => p.kind !== "product").length;
      case "products":
        return data.projects.filter((p) => p.kind === "product").length;
      case "technologies":
        return new Set(data.projects.flatMap((p) => p.stack.map((t) => t.trim().toLowerCase()).filter(Boolean))).size;
      case "blogPosts":
        return data.blogPosts;
      case "years": {
        const since = Number(stat.since.trim());
        return /^\d{4}$/.test(stat.since.trim()) && since <= data.year ? Math.max(1, data.year - since) : null;
      }
      default:
        return null;
    }
  };
  const n = count();
  return n === null ? stat.value : `${n}${stat.value.trim()}`;
}
