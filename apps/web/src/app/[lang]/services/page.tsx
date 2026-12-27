import { getContent, getFaqs } from "@/lib/data";
import { langFrom, type LangProps } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { Services } from "@/components/sections/Services";
import { Process } from "@/components/sections/Process";
import { Faq } from "@/components/sections/Faq";

export const revalidate = 60;

export const generateMetadata = pageMetadata("services");

export default async function ServicesPage({ params }: LangProps) {
  const lang = await langFrom(params);
  const [content, faqs] = await Promise.all([getContent(lang), getFaqs()]);

  return (
    <main className="pt-12 sm:pt-20">
      <Services content={content} as="h1" />
      <Process content={content} />
      <Faq faqs={faqs} intro={content.sections.faq} />
    </main>
  );
}
