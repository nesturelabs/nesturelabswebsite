import * as db from "@nesturelabs/db/admin";
import { Card } from "@nesturelabs/ui";
import Link from "next/link";

export default async function DashboardHome() {
  const [projects, posts, testimonials, faqs, messages] = await Promise.all([
    db.countProjects(),
    // Until 20261224000000_blog_posts.sql is applied the table is missing; show a dash, not a crashed dashboard.
    db.countBlogPosts().catch((e: Error) => {
      if (/schema cache|does not exist|no count returned/.test(e.message)) return "—";
      throw e;
    }),
    db.countTestimonials(),
    db.countFaqs(),
    db.countContactSubmissions(),
  ]);

  const tiles = [
    { label: "Portfolio projects", value: projects, href: "/projects" },
    { label: "Blog posts", value: posts, href: "/blog" },
    { label: "Testimonials", value: testimonials, href: "/testimonials" },
    { label: "FAQ entries", value: faqs, href: "/faq" },
    { label: "Contact messages", value: messages, href: "/messages" },
  ];

  return (
    <div>
      <h1 className="mb-1 text-2xl font-semibold">Overview</h1>
      <p className="mb-8 text-sm text-muted">Everything editable here publishes straight to the live site.</p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {tiles.map((t) => (
          <Link key={t.href} href={t.href}>
            <Card className="transition-colors hover:border-accent">
              <div className="font-mono text-[10px] tracking-[0.18em] text-muted">{t.label.toUpperCase()}</div>
              <div className="mt-3 text-3xl font-semibold">{t.value}</div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
