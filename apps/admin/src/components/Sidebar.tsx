import Link from "next/link";
import { signOut } from "@/auth";

const LINKS = [
  { href: "/", label: "Overview" },
  { href: "/projects", label: "Portfolio" },
  { href: "/testimonials", label: "Testimonials" },
  { href: "/faq", label: "FAQ" },
  { href: "/messages", label: "Messages" },
  { href: "/settings", label: "Site Content" },
];

export function Sidebar({ email }: { email?: string | null }) {
  return (
    <aside className="flex h-screen w-60 flex-none flex-col justify-between border-r border-border bg-[#0C0C0E] p-5">
      <div>
        <div className="mb-8 font-mono text-[10px] tracking-[0.22em] text-accent">NESTURE LABS / ADMIN</div>
        <nav className="flex flex-col gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2.5 text-sm text-muted transition-colors hover:bg-[#1A1A1D] hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="flex flex-col gap-3 border-t border-border pt-4">
        <div className="truncate text-xs text-muted">{email}</div>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/login" });
          }}
        >
          <button type="submit" className="text-xs text-muted hover:text-foreground">
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
