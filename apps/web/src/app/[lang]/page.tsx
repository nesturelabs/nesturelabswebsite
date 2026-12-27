import { getContent, isTranslated, getProjects, getTestimonials, getFaqs, getBlogPosts } from "@/lib/data";
import { alternatesFor, langFrom, type LangProps } from "@/lib/i18n";
import type { Metadata } from "next";
import { Hero } from "@/components/sections/Hero";
import { HowWeThink } from "@/components/sections/HowWeThink";
import { ProblemsWeSolve } from "@/components/sections/ProblemsWeSolve";
import { Services } from "@/components/sections/Services";
import { Trusted } from "@/components/sections/Trusted";
import { WhyUs } from "@/components/sections/WhyUs";
import { Process } from "@/components/sections/Process";
import { Results } from "@/components/sections/Results";
import { Portfolio } from "@/components/sections/Portfolio";
import { Testimonials } from "@/components/sections/Testimonials";
import { TechStack } from "@/components/sections/TechStack";
import { Blog } from "@/components/sections/Blog";
import { Faq } from "@/components/sections/Faq";
import { Cta } from "@/components/sections/Cta";

// Content is edited live in the admin CMS; re-render at most once a minute
// instead of freezing whatever the database held at build time.
export const revalidate = 60;

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  return { alternates: alternatesFor(await langFrom(params), "/", await isTranslated()) };
}

export default async function Home({ params }: LangProps) {
  const lang = await langFrom(params);
  const [content, projects, testimonials, faqs, posts] = await Promise.all([
    getContent(lang),
    getProjects(),
    getTestimonials(),
    getFaqs(),
    getBlogPosts(),
  ]);

  return (
    <main>
      <Hero content={content} />
      <HowWeThink content={content} />
      <ProblemsWeSolve content={content} />
      <Services content={content} />
      <Trusted content={content} />
      <WhyUs content={content} />
      <Process content={content} />
      <Results content={content} />
      <Portfolio projects={projects} intro={content.sections.portfolio} />
      <Testimonials testimonials={testimonials} intro={content.sections.testimonials} />
      <TechStack content={content} />
      <Blog content={content} posts={posts} />
      <Faq faqs={faqs} intro={content.sections.faq} />
      <Cta content={content} />
    </main>
  );
}
