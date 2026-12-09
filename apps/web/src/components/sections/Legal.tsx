import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Shared chrome for the policy pages (/privacy, /terms). The draft notice is
 * deliberately rendered on the page, not just noted in a commit message:
 * these documents were drafted from how the site actually behaves, but they
 * have not been reviewed by a lawyer. Delete `<LegalPage review>` once they
 * have been.
 */
export function LegalPage({
  title,
  updated,
  review = false,
  children,
}: {
  title: string;
  updated: string;
  review?: boolean;
  children: ReactNode;
}) {
  return (
    <main>
      <section className="mx-auto max-w-[820px] px-5 pb-20 pt-32 sm:px-10 sm:pt-40 lg:px-20">
        {/* One `Reveal` per block rather than one around the whole page, so a
            long document reveals as you scroll it instead of in a single flip. */}
        <Reveal>
          <h1 className="font-heading text-[32px] font-semibold leading-[1.05] tracking-[-0.03em] lg:text-[46px]">
            {title}
          </h1>
          <p className="mt-3 font-mono text-[10.5px] tracking-[0.16em] text-muted">LAST UPDATED {updated}</p>

          {review && (
            <p className="mt-8 rounded-[14px] border border-accent/40 bg-accent/[0.06] p-4 text-[13.5px] leading-[1.6] text-muted">
              <span className="font-medium text-foreground">Draft pending legal review.</span> This document describes
              how the site currently works, but it has not been checked by a lawyer and may not meet the requirements
              that apply to you.
            </p>
          )}
        </Reveal>

        <div className="mt-10 flex flex-col gap-9">{children}</div>
      </section>
    </main>
  );
}

export function LegalSection({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <Reveal>
      <section className="flex flex-col gap-3">
        <h2 className="font-heading text-[19px] font-semibold tracking-[-0.02em]">{heading}</h2>
        <div className="flex flex-col gap-3 text-[14.5px] leading-[1.75] text-muted">{children}</div>
      </section>
    </Reveal>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}
