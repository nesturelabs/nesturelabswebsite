import "server-only";
import type { Stat } from "@nesturelabs/content";
import { getBlogPosts, getProjects } from "@/lib/data";
import { statValue } from "@/lib/stats";

/** Stats with their auto-counted values filled in from the published projects and posts. */
export async function liveStats(stats: Stat[]): Promise<Stat[]> {
  const [projects, posts] = await Promise.all([getProjects(), getBlogPosts()]);
  const data = { projects, blogPosts: posts.length, year: new Date().getUTCFullYear() };
  return stats.map((s) => ({ ...s, value: statValue(s, data) }));
}
