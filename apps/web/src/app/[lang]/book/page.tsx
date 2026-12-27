import type { Metadata } from "next";
import { LocalLink as Link } from "@/components/ui/LocalLink";
import { redirect } from "next/navigation";
import { getContent, isTranslated } from "@/lib/data";
import { alternatesFor, langFrom, localPath, type LangProps } from "@/lib/i18n";
import { Reveal } from "@/components/ui/Reveal";
import { embedUrl } from "@/lib/booking";

export const revalidate = 60;

export async function generateMetadata({ params }: LangProps): Promise<Metadata> {
  const lang = await langFrom(params);
  const { booking } = await getContent(lang);
  return { title: booking.title, description: booking.intro, alternates: alternatesFor(lang, "/book", await isTranslated()) };
}

export default async function BookPage({ params }: LangProps) {
  const lang = await langFrom(params);
  const { booking } = await getContent(lang);
  const src = embedUrl(booking.url);
  // Booking is switched off until a link is set in the admin; the contact form covers the same need.
  if (!src) redirect(localPath(lang, "/contact"));

  return (
    <main className="mx-auto max-w-[1000px] px-5 pb-24 pt-32 sm:px-10 sm:pt-40">
      <Reveal>
        <h1 className="font-heading text-[32px] font-semibold leading-[1.08] tracking-[-0.03em] lg:text-[44px]">{booking.title}</h1>
        <p className="mt-4 max-w-[60ch] text-[17px] leading-[1.7] text-muted">{booking.intro}</p>
      </Reveal>
      <div className="mt-10 overflow-hidden rounded-[18px] border border-border bg-white">
        <iframe src={src} title={booking.title} loading="lazy" className="block h-[760px] w-full" />
      </div>
      <Link href="/contact" className="mt-6 inline-block text-[14px] text-accent hover:text-accent-bright">
        {booking.writeInstead} →
      </Link>
    </main>
  );
}
