import { getContent, getBlogPosts } from "@/lib/data";
import { langFrom, type LangProps } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { Blog } from "@/components/sections/Blog";

export const revalidate = 60;

export const generateMetadata = pageMetadata("blog");

export default async function BlogPage({ params }: LangProps) {
  const lang = await langFrom(params);
  const [content, posts] = await Promise.all([getContent(lang), getBlogPosts()]);

  return (
    <main className="pt-12 sm:pt-20">
      <Blog content={content} posts={posts} as="h1" />
    </main>
  );
}
