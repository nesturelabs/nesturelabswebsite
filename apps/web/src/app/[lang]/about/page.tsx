import { getContent } from "@/lib/data";
import { langFrom, type LangProps } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { WhyUs } from "@/components/sections/WhyUs";
import { Process } from "@/components/sections/Process";
import { Trusted } from "@/components/sections/Trusted";
import { Results } from "@/components/sections/Results";

export const revalidate = 60;

export const generateMetadata = pageMetadata("about");

export default async function AboutPage({ params }: LangProps) {
  const lang = await langFrom(params);
  const content = await getContent(lang);

  return (
    <main className="pt-12 sm:pt-20">
      <WhyUs content={content} as="h1" />
      <Process content={content} />
      <Trusted content={content} />
      <Results content={content} />
    </main>
  );
}
