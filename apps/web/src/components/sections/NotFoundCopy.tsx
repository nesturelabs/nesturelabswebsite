"use client";

import { usePathname } from "next/navigation";
import { LocalLink as Link } from "@/components/ui/LocalLink";
import { langOf, type Lang } from "@/lib/i18n";

type Copy = { title: string; description: string; home: string; cta: { label: string; href: string } };

/** not-found.tsx receives no params, so the language is read from the address here. */
export function NotFoundCopy(copy: Record<Lang, Copy>) {
  const text = copy[langOf(usePathname())];
  return (
    <main className="mx-auto flex min-h-[80vh] max-w-[760px] flex-col items-start justify-center px-5 pb-24 pt-32 sm:px-10">
      <span className="font-mono text-[11px] tracking-[0.2em] text-accent">404</span>
      <h1 className="mt-4 font-heading text-[clamp(36px,6vw,56px)] font-semibold leading-[1.05] tracking-[-0.03em] text-foreground">
        {text.title}
      </h1>
      <p className="mt-5 max-w-[560px] text-[17px] leading-[1.7] text-muted">{text.description}</p>
      <div className="mt-9 flex flex-wrap gap-3">
        <Link
          href="/"
          className="rounded-full bg-accent px-6 py-3 text-[14px] font-medium text-white shadow-[0_0_22px_rgba(229,9,20,0.45)] transition-colors hover:bg-accent-bright"
        >
          {text.home}
        </Link>
        <Link
          href={text.cta.href}
          className="rounded-full border border-border px-6 py-3 text-[14px] text-foreground/85 transition-colors hover:text-foreground"
        >
          {text.cta.label}
        </Link>
      </div>
    </main>
  );
}
