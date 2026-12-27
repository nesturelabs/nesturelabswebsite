import { getContent } from "@/lib/data";
import { notFoundMetadata } from "@/lib/seo";
import { NotFoundCopy } from "@/components/sections/NotFoundCopy";
import type { Lang } from "@/lib/i18n";

// Without this the 404 carried the homepage's title. Text is edited under SEO → "Not found" in the admin.
export const generateMetadata = () => notFoundMetadata();

async function copy(lang: Lang) {
  const { seo, nav } = await getContent(lang);
  return { title: seo.notFound.title, description: seo.notFound.description, home: nav.links.find((l) => l.href === "/")?.label ?? "Home", cta: nav.cta };
}

export default async function NotFound() {
  const [en, si] = await Promise.all([copy("en"), copy("si")]);
  return <NotFoundCopy en={en} si={si} />;
}
