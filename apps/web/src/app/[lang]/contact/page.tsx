import { getContent, getFaqs } from "@/lib/data";
import { langFrom, type LangProps } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { Cta } from "@/components/sections/Cta";
import { Faq } from "@/components/sections/Faq";

export const revalidate = 60;

export const generateMetadata = pageMetadata("contact");

export default async function ContactPage({ params }: LangProps) {
  const lang = await langFrom(params);
  const [content, faqs] = await Promise.all([getContent(lang), getFaqs()]);

  return (
    <main className="pt-12 sm:pt-20">
      <Cta content={content} as="h1" />
      <Faq faqs={faqs} intro={content.sections.faq} />
    </main>
  );
}
