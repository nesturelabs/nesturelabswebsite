import type { Metadata } from "next";
import { getSiteContent, getFaqs } from "@/lib/data";
import { Cta } from "@/components/sections/Cta";
import { Faq } from "@/components/sections/Faq";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Contact",
  description: "Tell us about your project — free consultation, no-obligation quote.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const [content, faqs] = await Promise.all([getSiteContent(), getFaqs()]);

  return (
    <main className="pt-12 sm:pt-20">
      <Cta content={content} as="h1" />
      <Faq faqs={faqs} intro={content.sections.faq} />
    </main>
  );
}
