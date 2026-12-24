import type { Metadata } from "next";
import { getSiteContent, getProjects, getTestimonials } from "@/lib/data";
import { Portfolio } from "@/components/sections/Portfolio";
import { Results } from "@/components/sections/Results";
import { Testimonials } from "@/components/sections/Testimonials";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Portfolio",
  description: "Selected work across web, mobile, AI and cloud — with the numbers and the clients behind it.",
  alternates: { canonical: "/portfolio" },
};

export default async function PortfolioPage() {
  const [content, projects, testimonials] = await Promise.all([
    getSiteContent(),
    getProjects(),
    getTestimonials(),
  ]);

  return (
    <main className="pt-12 sm:pt-20">
      <Portfolio projects={projects} intro={content.sections.portfolio} as="h1" />
      <Results content={content} />
      <Testimonials testimonials={testimonials} intro={content.sections.testimonials} />
    </main>
  );
}
