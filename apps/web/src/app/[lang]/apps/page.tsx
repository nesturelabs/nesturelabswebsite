import { LocalLink as Link } from "@/components/ui/LocalLink";
import { redirect } from "next/navigation";
import { getContent } from "@/lib/data";
import { langFrom, localPath, type LangProps } from "@/lib/i18n";
import { getApps } from "@/lib/apps";
import { pageMetadata } from "@/lib/seo";
import { Reveal } from "@/components/ui/Reveal";
import { CoverImage } from "@/components/ui/CoverImage";
import { CategoryArt } from "@/components/ui/CategoryArt";
import { WaitlistSignup } from "@/components/ui/WaitlistSignup";

export const revalidate = 60;

export const generateMetadata = pageMetadata("apps");

const storeButton =
  "inline-flex min-h-[44px] items-center rounded-full border border-border px-5 text-sm text-foreground transition-colors hover:border-accent";

export default async function AppsPage({ params }: LangProps) {
  const lang = await langFrom(params);
  const [content, apps] = await Promise.all([getContent(lang), getApps()]);
  // No products listed yet: nothing to show here.
  if (apps.length === 0) redirect(localPath(lang, "/portfolio"));
  const intro = content.sections.apps;
  const text = content.appsPage;

  return (
    <main className="mx-auto max-w-[1440px] px-5 pb-24 pt-32 sm:px-10 sm:pt-40 lg:px-20">
      <Reveal>
        <div className="flex items-center gap-2.5 font-mono text-[10.5px] tracking-[0.22em] text-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_10px_#E50914]" />
          {intro.eyebrow}
        </div>
        <h1 className="mt-4 max-w-[22ch] font-heading text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[50px]">
          {intro.headline}
        </h1>
        {intro.subcopy && <p className="mt-4 max-w-[56ch] text-base leading-[1.7] text-muted">{intro.subcopy}</p>}
      </Reveal>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        {apps.map((app) => (
          <article key={app.id} id={app.slug} className="flex flex-col gap-5 rounded-[18px] border border-border bg-[#0E0E10] p-6 sm:p-8">
            <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-border">
              {app.imageUrl ? <CoverImage src={app.imageUrl} alt={app.title} /> : <CategoryArt category={app.category} className="absolute inset-0" />}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5 font-mono text-[10.5px] tracking-[0.14em] text-muted">
                <span className="rounded-full border border-border px-2 py-1 text-accent">{app.category.toUpperCase()}</span>
                {!app.released && <span>{text.comingSoon}</span>}
              </div>
              <h2 className="mt-3 font-heading text-[24px] font-semibold tracking-[-0.02em]">{app.title}</h2>
              <p className="mt-2 text-[15px] leading-[1.7] text-muted">{app.summary}</p>
            </div>

            {(app.screenshots?.length ?? 0) > 0 && (
              <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2" aria-label={`${app.title} screenshots`}>
                {app.screenshots!.map((src, i) => (
                  <div key={src} className="relative aspect-[9/19] w-[140px] flex-none snap-start overflow-hidden rounded-xl border border-border">
                    <CoverImage src={src} alt={`${app.title} screenshot ${i + 1}`} />
                  </div>
                ))}
              </div>
            )}

            <div className="mt-auto flex flex-col gap-4">
              {app.released ? (
                <div className="flex flex-wrap gap-2.5">
                  {app.playStore && (
                    <a href={app.playStore} target="_blank" rel="noopener noreferrer" className={storeButton}>
                      {text.playStore}
                    </a>
                  )}
                  {app.appStore && (
                    <a href={app.appStore} target="_blank" rel="noopener noreferrer" className={storeButton}>
                      {text.appStore}
                    </a>
                  )}
                </div>
              ) : (
                <WaitlistSignup app={app.slug} appTitle={app.title} text={text} />
              )}
              <Link href={`/portfolio/${app.slug}`} className="text-sm text-accent hover:text-accent-bright">
                {text.caseStudy} →
              </Link>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
