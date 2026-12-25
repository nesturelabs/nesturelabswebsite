import { slugify, storeLink, type ProjectRecord } from "@nesturelabs/content";
import { getProjects } from "@/lib/data";

export type AppListing = ProjectRecord & { slug: string; playStore: string | null; appStore: string | null; released: boolean };

/** Published projects marked as our own product, with their store links checked (https only). */
export async function getApps(): Promise<AppListing[]> {
  return (await getProjects())
    .filter((p) => p.kind === "product")
    .map((p) => {
      const playStore = storeLink(p.playStoreUrl);
      const appStore = storeLink(p.appStoreUrl);
      return { ...p, slug: slugify(p.title), playStore, appStore, released: !!(playStore || appStore) };
    });
}
