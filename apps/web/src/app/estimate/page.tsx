import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSiteContent } from "@/lib/data";
import { estimatorReady } from "@/lib/estimate";
import { Reveal } from "@/components/ui/Reveal";
import { Estimator } from "@/components/sections/Estimator";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const { estimator } = await getSiteContent();
  return { title: estimator.title, description: estimator.intro, alternates: { canonical: "/estimate" } };
}

export default async function EstimatePage() {
  const { estimator } = await getSiteContent();
  // Hidden until the admin has priced at least one project type; the contact form covers the same need.
  if (!estimatorReady(estimator)) redirect("/contact");

  return (
    <main className="mx-auto max-w-[1100px] px-5 pb-24 pt-32 sm:px-10 sm:pt-40">
      <Reveal>
        <h1 className="font-heading text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] lg:text-[44px]">{estimator.title}</h1>
        <p className="mt-4 max-w-[62ch] text-[17px] leading-[1.7] text-muted">{estimator.intro}</p>
      </Reveal>
      <Estimator config={estimator} />
    </main>
  );
}
