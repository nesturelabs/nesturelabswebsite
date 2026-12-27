import Link from "next/link";
import { getSiteContent } from "@/lib/data";
import { notFoundMetadata } from "@/lib/seo";

// Without this the 404 carried the homepage's title. Text is edited under SEO → "Not found" in the admin.
export const generateMetadata = notFoundMetadata;

export default async function NotFound() {
  const { seo, nav } = await getSiteContent();
  const home = nav.links.find((l) => l.href === "/");

  return (
    <main className="mx-auto flex min-h-[80vh] max-w-[760px] flex-col items-start justify-center px-5 pb-24 pt-32 sm:px-10">
      <span className="font-mono text-[11px] tracking-[0.2em] text-accent">404</span>
      <h1 className="mt-4 font-heading text-[clamp(36px,6vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em] text-foreground">
        {seo.notFound.title}
      </h1>
      <p className="mt-5 max-w-[560px] text-[17px] leading-[1.7] text-muted">{seo.notFound.description}</p>
      <div className="mt-9 flex flex-wrap gap-3">
        <Link
          href="/"
          className="rounded-full bg-accent px-6 py-3 text-[14px] font-medium text-white shadow-[0_0_22px_rgba(229,9,20,0.45)] transition-colors hover:bg-accent-bright"
        >
          {home?.label ?? "Home"}
        </Link>
        <Link
          href={nav.cta.href}
          className="rounded-full border border-border px-6 py-3 text-[14px] text-foreground/85 transition-colors hover:text-foreground"
        >
          {nav.cta.label}
        </Link>
      </div>
    </main>
  );
}
