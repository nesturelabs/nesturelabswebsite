import { getContent, getProjects, getTestimonials } from "@/lib/data";
import { langFrom, type LangProps } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { Portfolio } from "@/components/sections/Portfolio";
import { Results } from "@/components/sections/Results";
import { Testimonials } from "@/components/sections/Testimonials";

export const revalidate = 60;

export const generateMetadata = pageMetadata("portfolio");

export default async function PortfolioPage({ params }: LangProps) {
  const lang = await langFrom(params);
  const [content, projects, testimonials] = await Promise.all([
    getContent(lang),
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
