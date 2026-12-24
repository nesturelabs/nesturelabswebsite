import { getSiteContent } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { Blog } from "@/components/sections/Blog";

export const revalidate = 60;

export const generateMetadata = () => pageMetadata("blog");

export default async function BlogPage() {
  const content = await getSiteContent();

  return (
    <main className="pt-12 sm:pt-20">
      <Blog content={content} as="h1" />
    </main>
  );
}
