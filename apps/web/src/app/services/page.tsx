import type { Metadata } from "next";
import { getSiteContent, getFaqs } from "@/lib/data";
import { Services } from "@/components/sections/Services";
import { Process } from "@/components/sections/Process";
import { Faq } from "@/components/sections/Faq";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Services",
  description: "Web, mobile, AI and cloud work — what we build, how a project runs, and the questions we get asked most.",
  alternates: { canonical: "/services" },
};

export default async function ServicesPage() {
  const [content, faqs] = await Promise.all([getSiteContent(), getFaqs()]);

  return (
    <main className="pt-12 sm:pt-20">
      <Services content={content} as="h1" />
      <Process content={content} />
      <Faq faqs={faqs} intro={content.sections.faq} />
    </main>
  );
}
