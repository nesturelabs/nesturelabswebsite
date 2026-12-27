import { LocalLink as Link } from "@/components/ui/LocalLink";
import type { SiteContent } from "@nesturelabs/content";
import { LogoMark } from "@/components/ui/LogoMark";
import { NewsletterSignup } from "@/components/ui/NewsletterSignup";
import type { IconType } from "react-icons";
import { FaFacebookF, FaGithub, FaInstagram, FaLinkedinIn, FaTiktok, FaXTwitter, FaYoutube } from "react-icons/fa6";

const SOCIAL: { key: keyof SiteContent["company"]["social"]; label: string; Icon: IconType }[] = [
  { key: "linkedin", label: "LinkedIn", Icon: FaLinkedinIn },
  { key: "x", label: "X", Icon: FaXTwitter },
  { key: "github", label: "GitHub", Icon: FaGithub },
  { key: "instagram", label: "Instagram", Icon: FaInstagram },
  { key: "facebook", label: "Facebook", Icon: FaFacebookF },
  { key: "youtube", label: "YouTube", Icon: FaYoutube },
  { key: "tiktok", label: "TikTok", Icon: FaTiktok },
];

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
            <span lang="en" className="flex flex-col gap-0.5">
              <span className="font-heading text-sm font-bold tracking-[0.24em]">NESTURE</span>
              <span className="font-mono text-[10.5px] font-medium tracking-[0.42em] text-[#FF6B6B]">LABS</span>
            </span>
          </div>
          <p className="max-w-[34ch] text-sm leading-relaxed text-muted">{content.company.tagline}</p>
          <div className="flex flex-wrap gap-2">
            {/* Accounts left as "#" (or empty) in Site Content are hidden rather than linking nowhere. */}
            {SOCIAL.filter(({ key }) => content.company.social[key] && content.company.social[key] !== "#").map(({ key, label, Icon }) => (
              <a
                key={key}
                href={content.company.social[key]}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${content.company.name} on ${label}`}
                className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-border text-muted hover:border-accent hover:text-foreground"
              >
                <Icon size={15} aria-hidden />
              </a>
            ))}
          </div>
        </div>
        {content.footer.columns.map((col, i) => (
          <FooterColumn key={i} title={col.title} links={col.links} />
        ))}
        <div className="flex flex-col gap-3.5">
          <div className="font-mono text-[9.5px] tracking-[0.18em] text-muted">CONTACT</div>
          <Link href={`mailto:${content.company.email}`} className="text-[13.5px] text-muted hover:text-foreground">
            {content.company.email}
          </Link>
          <a
            href={`https://wa.me/${content.company.whatsapp.replace(/\D/g, "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[13.5px] text-muted hover:text-foreground"
          >
            WhatsApp {content.company.whatsapp}
          </a>
          <a href={`tel:${content.company.whatsapp.replace(/[^\d+]/g, "")}`} className="text-[13.5px] text-muted hover:text-foreground">
            Call {content.company.whatsapp}
          </a>
          <div className="text-[13.5px] text-muted">{content.company.location}</div>
        </div>
      </div>
      {/* Below the columns, not above: the mascot trace crosses just above #footer-cols on its way to the logo. */}
      <div className="mx-auto max-w-[1440px] border-t border-[#1B1B1F] px-5 py-10 sm:px-10 lg:px-20">
        <NewsletterSignup text={content.newsletter} source="footer" />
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
          {content.footer.note}
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: { label: string; href: string }[] }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="font-mono text-[9.5px] tracking-[0.18em] text-muted">{title.toUpperCase()}</div>
      {links.map((l, i) => (
        <Link key={i} href={l.href} className="text-[13.5px] text-muted hover:text-foreground">
          {l.label}
        </Link>
      ))}
    </div>
  );
}
