"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/analytics", label: "Analytics" },
  { href: "/projects", label: "Portfolio" },
  { href: "/blog", label: "Blog" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/faq", label: "FAQ" },
  { href: "/messages", label: "Messages" },
  { href: "/newsletter", label: "Newsletter" },
  { href: "/settings", label: "Site Content" },
  { href: "/sinhala", label: "Sinhala" },
  { href: "/backup", label: "Backup" },
  { href: "/account", label: "Account" },
];

export function SidebarNav({ unread }: { unread: number }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {LINKS.map((l) => {
        // "/" would prefix-match every route, so Overview only counts on an exact match.
        const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-lg px-3 py-2.5 text-sm transition-colors ${
              active ? "bg-[#1A1A1D] text-foreground" : "text-muted hover:bg-[#1A1A1D] hover:text-foreground"
            }`}
          >
            {l.label}
            {l.href === "/messages" && unread > 0 && (
              <span className="ml-2 rounded-full bg-[#E50914] px-1.5 py-0.5 text-[10px] font-semibold text-white" aria-label={`${unread} unread`}>
                {unread}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
