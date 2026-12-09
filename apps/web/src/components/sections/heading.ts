/**
 * Sections that lead a standalone page take `as="h1"` there, and keep the
 * default `h2` on the homepage, where the hero already supplies the h1.
 * Without it the composed pages (/about, /services, /portfolio, /blog,
 * /contact) have no h1 at all, since their copy starts at h2.
 */
export type SectionHeading = "h1" | "h2";
