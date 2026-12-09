import type { Metadata } from "next";
import { getSiteContent } from "@/lib/data";
import { Blog } from "@/components/sections/Blog";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Blog",
  description: "Field notes from the build — short, practical write-ups from inside real engagements.",
  alternates: { canonical: "/blog" },
};

export default async function BlogPage() {
  const content = await getSiteContent();

  return (
    <main className="pt-12 sm:pt-20">
      <Blog content={content} as="h1" />
    </main>
  );
}
