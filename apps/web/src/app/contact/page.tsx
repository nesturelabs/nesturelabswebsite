import { getSiteContent, getFaqs } from "@/lib/data";
import { pageMetadata } from "@/lib/seo";
import { Cta } from "@/components/sections/Cta";
import { Faq } from "@/components/sections/Faq";

export const revalidate = 60;

export const generateMetadata = () => pageMetadata("contact");

export default async function ContactPage() {
  const [content, faqs] = await Promise.all([getSiteContent(), getFaqs()]);

  return (
    <main className="pt-12 sm:pt-20">
      <Cta content={content} as="h1" />
      <Faq faqs={faqs} intro={content.sections.faq} />
    </main>
  );
}
