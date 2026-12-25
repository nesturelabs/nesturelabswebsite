import { slugify } from "@nesturelabs/content";

/** Homepage sections the assistant may link to or send the robot spider to. Keep in sync with the section ids in components/sections. */
export const SITE_SECTIONS: [href: string, label: string][] = [
  ["/#services", "Services: what we build"],
  ["/#why", "Why us / about the studio"],
  ["/#process", "How a project runs, step by step"],
  ["/#results", "Results and headline numbers"],
  ["/#portfolio", "Portfolio: past projects"],
  ["/#testimonials", "What clients say"],
  ["/#stack", "Tech stack"],
  ["/#blog", "Blog"],
  ["/#faq", "FAQ"],
  ["/#cta", "Contact form, to get in touch or start a project"],
];

const PAGES = ["/", "/about", "/services", "/portfolio", "/blog", "/contact"];

/** Every place on the site the robot spider may be sent to, built from the live content. */
export function guidePlaces(input: {
  services: { title: string }[];
  projects: { title: string }[];
  posts: { slug: string }[];
  /** The cost estimator is live (has prices). */
  estimate?: boolean;
}): string[] {
  return [
    ...PAGES,
    ...(input.estimate ? ["/estimate"] : []),
    ...SITE_SECTIONS.map(([href]) => href),
    ...input.services.map((s) => `/services/${slugify(s.title)}`),
    ...input.projects.map((p) => `/portfolio/${slugify(p.title)}`),
    ...input.posts.map((p) => `/blog/${p.slug}`),
  ];
}

/** Exact match only: the model can't smuggle in a query string, another host or an unknown page. */
export function isGuidePlace(place: string, places: string[]): boolean {
  return places.includes(place);
}
