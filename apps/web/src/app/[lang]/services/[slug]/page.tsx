import { notFoundMetadata, SHARE_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import { LocalLink as Link } from "@/components/ui/LocalLink";
import { notFound } from "next/navigation";
import type { Service } from "@nesturelabs/content";
import { getContent, isTranslated, getProjects } from "@/lib/data";
import { alternatesFor, asLang, type Lang } from "@/lib/i18n";
import { serviceSlug, slugify } from "@nesturelabs/content";
import { Reveal } from "@/components/ui/Reveal";
import { ServiceIcon } from "@/components/ui/icons";
import { CategoryArt } from "@/components/ui/CategoryArt";

// Services live in the CMS's single content JSON (not their own DB table),
// so the set of valid slugs can change between deploys - render on demand
// and revalidate on the homepage's cadence rather than pinning static params.
export const revalidate = 60;
export const dynamicParams = true;

async function findService(slug: string, lang: Lang): Promise<{ service: Service; all: Service[] } | null> {
  const { services } = await getContent(lang);
  const service = services.find((s) => serviceSlug(s) === slug);
  return service ? { service, all: services } : null;
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { slug, lang: segment } = await params;
  const lang = asLang(segment);
  const found = await findService(slug, lang);
  if (!found) return notFoundMetadata(lang);
  const { service } = found;
  return {
    title: service.title,
    description: service.description,
    alternates: alternatesFor(lang, `/services/${slug}`, await isTranslated()),
    openGraph: { title: service.title, description: service.description, images: [{ url: SHARE_IMAGE }] },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { slug, lang: segment } = await params;
  const lang = asLang(segment);
  const found = await findService(slug, lang);
  if (!found) notFound();
  const { service, all } = found;

  const [content, projects] = await Promise.all([getContent(lang), getProjects()]);
  const related = projects.filter((p) => p.category === service.icon).slice(0, 3);
  const otherServices = all.filter((s) => s.title !== service.title);

  return (
    <main>
      <section className="mx-auto max-w-[1100px] px-5 pb-16 pt-32 sm:px-10 sm:pt-40 lg:px-20">
        <Reveal>
          <Link href="/services" className="inline-flex items-center gap-1.5 text-[13px] text-muted hover:text-foreground">
            ← All services
          </Link>

          <div className="mt-6 flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-border bg-[#141417]">
              <ServiceIcon icon={service.icon} size={26} />
            </div>
            <div>
              <div className="font-mono text-[10px] tracking-[0.16em] text-muted">
                SERVICE {service.index} · {service.problem.toUpperCase()}
              </div>
              <h1 className="mt-1 font-heading text-[32px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[46px]">
                {service.title}
              </h1>
            </div>
          </div>

          <p className="mt-6 max-w-[60ch] text-base leading-[1.7] text-muted">{service.description}</p>

          <div className="mt-5 flex flex-wrap gap-1.5">
            {service.bullets.map((b) => (
              <span key={b} className="rounded-md border border-border px-2.5 py-1 font-mono text-[11px] text-muted">
                {b}
              </span>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="rounded-full bg-accent px-6 py-3 text-[13.5px] font-semibold text-white transition-colors hover:bg-accent-bright"
            >
              Start Your Project →
            </Link>
            <Link
              href="/portfolio"
              className="rounded-full border border-border px-6 py-3 text-[13.5px] text-foreground transition-colors hover:border-accent"
            >
              See our work
            </Link>
          </div>
        </Reveal>
      </section>

      {related.length > 0 && (
        <section className="mx-auto max-w-[1100px] px-5 py-12 sm:px-10 lg:px-20">
          <Reveal>
            <h2 className="font-heading text-[22px] font-semibold tracking-[-0.02em]">Related work</h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {related.map((p) => (
                <Link key={p.id} href={`/portfolio/${slugify(p.title)}`} className="group block">
                  <div className="flex flex-col gap-3 rounded-[18px] border border-border bg-[#141417]/[.88] p-4 transition-colors group-hover:border-accent">
                    <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border bg-[#0E0E0F]">
                      <CategoryArt category={p.category} className="absolute inset-0" />
                    </div>
                    <h3 className="font-heading text-[16px] font-semibold tracking-[-0.02em]">{p.title}</h3>
                    <p className="text-[13px] leading-[1.55] text-muted">{p.summary}</p>
                  </div>
                </Link>
              ))}
            </div>
          </Reveal>
        </section>
      )}

      <section className="mx-auto max-w-[1100px] px-5 py-12 sm:px-10 lg:px-20">
        <Reveal>
          <h2 className="font-heading text-[22px] font-semibold tracking-[-0.02em]">How a project runs</h2>
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {content.process.map((step, i) => (
              <div key={step.title} className="rounded-[18px] border border-border bg-[#141417]/[.88] p-4">
                <div className="font-mono text-[10px] tracking-[0.16em] text-muted">{String(i + 1).padStart(2, "0")}</div>
                <h3 className="mt-2 font-heading text-[16px] font-semibold tracking-[-0.02em]">{step.title}</h3>
                <p className="mt-1.5 text-[13px] leading-[1.55] text-muted">{step.description}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1100px] px-5 py-12 sm:px-10 lg:px-20">
        <Reveal>
          <h2 className="font-heading text-[22px] font-semibold tracking-[-0.02em]">Other services</h2>
          <div className="mt-6 flex flex-wrap gap-2.5">
            {otherServices.map((s) => (
              <Link
                key={s.title}
                href={`/services/${serviceSlug(s)}`}
                className="rounded-full border border-border px-4 py-2 text-[13px] text-muted transition-colors hover:border-accent hover:text-foreground"
              >
                {s.title}
              </Link>
            ))}
          </div>
        </Reveal>
      </section>
    </main>
  );
}
