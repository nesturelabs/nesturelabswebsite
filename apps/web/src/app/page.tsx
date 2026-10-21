import { getSiteContent, getProjects, getTestimonials, getFaqs } from "@/lib/data";
import { Hero } from "@/components/sections/Hero";
import { Services } from "@/components/sections/Services";
import { Trusted } from "@/components/sections/Trusted";
import { WhyUs } from "@/components/sections/WhyUs";
import { Process } from "@/components/sections/Process";
import { Results } from "@/components/sections/Results";
import { Portfolio } from "@/components/sections/Portfolio";
import { Testimonials } from "@/components/sections/Testimonials";
import { TechStack } from "@/components/sections/TechStack";
import { Faq } from "@/components/sections/Faq";
import { Cta } from "@/components/sections/Cta";

export default async function Home() {
  const [content, projects, testimonials, faqs] = await Promise.all([
    getSiteContent(),
    getProjects(),
    getTestimonials(),
    getFaqs(),
  ]);

  return (
    <main>
      <Hero content={content} />
      <Services content={content} />
      <Trusted content={content} />
      <WhyUs content={content} />
      <Process content={content} />
      <Results content={content} />
      <Portfolio projects={projects} />
      <Testimonials testimonials={testimonials} />
      <TechStack content={content} />
      <Faq faqs={faqs} />
      <Cta content={content} />
    </main>
  );
}
