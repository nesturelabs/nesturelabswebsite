import Link from "next/link";
import { LogoMark } from "@/components/ui/LogoMark";
import type { SiteContent } from "@nesturelabs/content";

export function SiteFooter({ content }: { content: SiteContent }) {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border bg-[#0A0A0B]/80">
      <div
        id="footer-cols"
        className="mx-auto grid max-w-[1440px] gap-9 px-5 py-16 sm:px-10 md:grid-cols-2 lg:grid-cols-5 lg:px-20"
      >
        <div className="flex flex-col gap-4 lg:col-span-1">
          <div className="flex items-center gap-2.5">
            {/* The mascot trace's terminus docks onto this element and settles
                centred on it, taking its place as the logo. */}
            <span data-footer-logo className="inline-flex">
              <LogoMark size={34} />
            </span>
            <span className="h-7 w-px flex-none bg-border" />
            <span className="flex flex-col gap-0.5">
              <span className="font-heading text-sm font-bold tracking-[0.24em]">NESTURE</span>
              <span className="font-mono text-[10.5px] font-medium tracking-[0.42em] text-[#FF6B6B]">LABS</span>
            </span>
          </div>
          <p className="max-w-[34ch] text-sm leading-relaxed text-muted">{content.company.tagline}</p>
          <div className="flex gap-2">
            {(["linkedin", "x", "github", "instagram"] as const).map((k) => (
              <Link
                key={k}
                href={content.company.social[k] || "#"}
                aria-label={k}
                className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-border font-mono text-[11px] text-muted hover:border-accent hover:text-foreground"
              >
                {k.slice(0, 2)}
              </Link>
            ))}
          </div>
        </div>
        <FooterColumn title="Services" links={[["Web Development", "/services"], ["Mobile Development", "/services"], ["AI & Automation", "/services"], ["Cloud & DevOps", "/services"]]} />
        <FooterColumn title="Company" links={[["About", "/about"], ["How we work", "/#process"], ["Portfolio", "/portfolio"], ["Careers", "/contact"]]} />
        <FooterColumn title="Resources" links={[["Blog", "/blog"], ["FAQ", "/#faq"], ["Tech stack", "/#stack"], ["Privacy", "/privacy"], ["Terms", "/terms"]]} />
        <div className="flex flex-col gap-3.5">
          <div className="font-mono text-[9.5px] tracking-[0.18em] text-muted">CONTACT</div>
          <Link href={`mailto:${content.company.email}`} className="text-[13.5px] text-muted hover:text-foreground">
            {content.company.email}
          </Link>
          <Link href="/contact" className="text-[13.5px] text-muted hover:text-foreground">
            WhatsApp {content.company.whatsapp}
          </Link>
          <div className="text-[13.5px] text-muted">{content.company.location}</div>
        </div>
      </div>
      <div
        id="footer-bar"
        className="mx-auto flex max-w-[1440px] flex-wrap justify-between gap-5 border-t border-[#1B1B1F] px-5 py-6 sm:px-10 lg:px-20"
      >
        <div className="font-mono text-[10px] tracking-[0.14em] text-muted">
          © {year} {content.company.name.toUpperCase()} — ALL RIGHTS RESERVED
        </div>
        <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.14em] text-muted">
          <span className="h-[5px] w-[5px] rounded-full bg-accent shadow-[0_0_8px_#E50914]" />
          BUILT IN COLOMBO, SHIPPED WORLDWIDE
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: [string, string][] }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="font-mono text-[9.5px] tracking-[0.18em] text-muted">{title.toUpperCase()}</div>
      {links.map(([label, href]) => (
        <Link key={label} href={href} className="text-[13.5px] text-muted hover:text-foreground">
          {label}
        </Link>
      ))}
    </div>
  );
}
