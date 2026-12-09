import type { Metadata } from "next";
import { getSiteContent } from "@/lib/data";
import { WhyUs } from "@/components/sections/WhyUs";
import { Process } from "@/components/sections/Process";
import { Trusted } from "@/components/sections/Trusted";
import { Results } from "@/components/sections/Results";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "About",
  description: "One team wired into every layer — how Nesture Labs works, and the results it ships.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const content = await getSiteContent();

  return (
    <main className="pt-12 sm:pt-20">
      <WhyUs content={content} as="h1" />
      <Process content={content} />
      <Trusted content={content} />
      <Results content={content} />
    </main>
  );
}
