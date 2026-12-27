import { z } from "zod";

export const heroSchema = z.object({
  eyebrow: z.string(),
  headline: z.string(),
  typedWords: z.array(z.string()),
  subcopy: z.string(),
  primaryCta: z.string(),
  secondaryCta: z.string(),
});

export const pillarSchema = z.object({
  title: z.string(),
  description: z.string(),
  icon: z.string(),
});

/** Where a stat's number can come from instead of being typed: counted live from the data on the site. */
export const STAT_SOURCES = {
  none: "Off — show the value as typed",
  projects: "Published projects",
  clientProjects: "Client projects",
  products: "Our own products",
  technologies: "Technologies used (across projects)",
  blogPosts: "Published blog posts",
  years: "Years since (set the year below)",
} as const;

export type StatSource = keyof typeof STAT_SOURCES;

export const statSchema = z.object({
  label: z.string(),
  value: z.string(),
  auto: z.enum(Object.keys(STAT_SOURCES) as [StatSource, ...StatSource[]]).default("none"),
  since: z.string().default(""),
});

export const serviceSchema = z.object({
  index: z.string(),
  problem: z.string(),
  title: z.string(),
  description: z.string(),
  bullets: z.array(z.string()),
  icon: z.string(),
  /** Set by localize() only: the English title's slug, so a translated service keeps its URL. */
  slug: z.string().optional(),
});

export const howWeThinkSchema = z.object({
  eyebrow: z.string().default("02 / HOW WE THINK"),
  headline: z.string().default("Every product starts with a strong structure."),
  subcopy: z
    .string()
    .default(
      "We build the frame before the surface: the anchor points, then the spokes, then the tight spiral that holds it all under load.",
    ),
  steps: z.array(z.string()).default(["Strategy", "Architecture", "Design", "Engineering"]),
});

export const problemsIntroSchema = z.object({
  eyebrow: z.string().default("03 / PROBLEMS WE SOLVE"),
  headline: z.string().default("Every problem, wrapped and turned into a service."),
  subcopy: z
    .string()
    .default("Eight disciplines, one team. We bind the problem, then ship the thing that replaces it."),
});

/** The eyebrow, heading and intro above a section. An empty subcopy renders no intro paragraph. */
export const sectionIntroSchema = z.object({
  eyebrow: z.string(),
  headline: z.string(),
  subcopy: z.string(),
});
export type SectionIntro = z.infer<typeof sectionIntroSchema>;

/**
 * The shipped copy for each section intro. It's also what fills in any intro
 * missing from content saved before these became editable, so one copy here
 * serves both the static fallback and old database rows.
 */
export const DEFAULT_SECTION_INTROS = {
  services: {
    eyebrow: "OUR SERVICES",
    headline: "Our Services Tailored for Your Success",
    subcopy: "Comprehensive technology solutions designed to accelerate your digital transformation.",
  },
  trusted: { eyebrow: "TRUSTED IN THE GLOBAL SECTOR", headline: "Teams in Colombo and beyond ship on our stack.", subcopy: "" },
  whyUs: {
    eyebrow: "WHY CHOOSE NESTURE LABS",
    headline: "One team wired into every layer.",
    subcopy:
      "No handovers between agencies or freelancers — the people who design it are the people who ship and support it.",
  },
  process: {
    eyebrow: "HOW WE WORK",
    headline: "Six steps, no surprises.",
    subcopy: "Every engagement runs the same rail end to end, so you always know what is happening and what comes next.",
  },
  portfolio: { eyebrow: "SELECTED WORK", headline: "Built to carry weight.", subcopy: "" },
  testimonials: { eyebrow: "WHAT OUR CLIENTS SAY", headline: "Reviewed by the people we shipped for.", subcopy: "" },
  techStack: { eyebrow: "OUR TECH STACK", headline: "Chips we solder on.", subcopy: "" },
  blog: {
    eyebrow: "FROM THE BLOG",
    headline: "Field notes from the build.",
    subcopy: "Short, practical write-ups from inside real engagements — no thought-leadership filler.",
  },
  faq: { eyebrow: "FAQ", headline: "Answers before you ask.", subcopy: "" },
  apps: {
    eyebrow: "OUR APPS",
    headline: "Things we build for ourselves.",
    subcopy: "Apps we design, ship and run as our own products. Try one, or get an email the day it launches.",
  },
} satisfies Record<string, SectionIntro>;

const intro = (fallback: SectionIntro) => sectionIntroSchema.default(fallback);

export const sectionIntrosSchema = z
  .object({
    services: intro(DEFAULT_SECTION_INTROS.services),
    trusted: intro(DEFAULT_SECTION_INTROS.trusted),
    whyUs: intro(DEFAULT_SECTION_INTROS.whyUs),
    process: intro(DEFAULT_SECTION_INTROS.process),
    portfolio: intro(DEFAULT_SECTION_INTROS.portfolio),
    testimonials: intro(DEFAULT_SECTION_INTROS.testimonials),
    techStack: intro(DEFAULT_SECTION_INTROS.techStack),
    blog: intro(DEFAULT_SECTION_INTROS.blog),
    faq: intro(DEFAULT_SECTION_INTROS.faq),
    apps: intro(DEFAULT_SECTION_INTROS.apps),
  })
  .default({});

const linkSchema = z.object({ label: z.string(), href: z.string() });

export const DEFAULT_NAV = {
  links: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Portfolio", href: "/portfolio" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
  ],
  cta: { label: "Get a Quote", href: "/contact" },
};

export const navSchema = z.object({ links: z.array(linkSchema), cta: linkSchema }).default(DEFAULT_NAV);

export const DEFAULT_FOOTER = {
  columns: [
    {
      title: "Services",
      links: [
        { label: "Web Development", href: "/services/web-development" },
        { label: "Mobile Development", href: "/services/mobile-apps" },
        { label: "AI & Automation", href: "/services/ai-solutions-and-agents" },
        { label: "Cloud & DevOps", href: "/services/cloud-and-hosting" },
      ],
    },
    {
      title: "Company",
      links: [
        { label: "About", href: "/about" },
        { label: "How we work", href: "/#process" },
        { label: "Portfolio", href: "/portfolio" },
        // No careers page yet; "Careers" here just led to the contact form.
        { label: "Contact", href: "/contact" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Blog", href: "/blog" },
        { label: "FAQ", href: "/#faq" },
        { label: "Tech stack", href: "/#stack" },
        { label: "Privacy", href: "/privacy" },
        { label: "Terms", href: "/terms" },
      ],
    },
  ],
  note: "BUILT IN COLOMBO, SHIPPED WORLDWIDE",
};

export const footerSchema = z
  .object({ columns: z.array(z.object({ title: z.string(), links: z.array(linkSchema) })), note: z.string() })
  .default(DEFAULT_FOOTER);

const seoEntrySchema = z.object({ title: z.string(), description: z.string() });

/** Home's title is used as-is; every other title gets " | <company name>" appended by the layout. */
export const DEFAULT_SEO = {
  home: {
    title: "Nesture Labs | Web, Mobile & AI Product Studio",
    description:
      "Websites, mobile apps, AI agents and the campaigns behind them — designed, built and shipped by one team.",
  },
  about: {
    title: "About",
    description: "One team wired into every layer — how Nesture Labs works, and the results it ships.",
  },
  services: {
    title: "Services",
    description: "Web, mobile, AI and cloud work — what we build, how a project runs, and the questions we get asked most.",
  },
  portfolio: {
    title: "Portfolio",
    description: "Selected work across web, mobile, AI and cloud — with the numbers and the clients behind it.",
  },
  blog: { title: "Blog", description: "Field notes from the build — short, practical write-ups from inside real engagements." },
  contact: { title: "Contact", description: "Tell us about your project — free consultation, no-obligation quote." },
  apps: { title: "Our Apps", description: "Mobile and web apps Nesture Labs builds and runs as its own products." },
  privacy: {
    title: "Privacy Policy",
    description: "What Nesture Labs collects when you use this site, why, and who processes it.",
  },
  terms: { title: "Terms of Use", description: "The terms that apply when you use the Nesture Labs website and its enquiry channels." },
  // Also the 404 page's own heading and text.
  notFound: {
    title: "Page not found",
    description: "That page doesn't exist or has moved. Head back to the homepage, or tell us what you were looking for.",
  },
} satisfies Record<string, z.infer<typeof seoEntrySchema>>;

const seoEntry = (fallback: z.infer<typeof seoEntrySchema>) => seoEntrySchema.default(fallback);

export const seoSchema = z
  .object({
    home: seoEntry(DEFAULT_SEO.home),
    about: seoEntry(DEFAULT_SEO.about),
    services: seoEntry(DEFAULT_SEO.services),
    portfolio: seoEntry(DEFAULT_SEO.portfolio),
    blog: seoEntry(DEFAULT_SEO.blog),
    contact: seoEntry(DEFAULT_SEO.contact),
    apps: seoEntry(DEFAULT_SEO.apps),
    privacy: seoEntry(DEFAULT_SEO.privacy),
    terms: seoEntry(DEFAULT_SEO.terms),
    notFound: seoEntry(DEFAULT_SEO.notFound),
  })
  .default({});

export const whyCardSchema = z.object({
  title: z.string(),
  description: z.string(),
});

export const processStepSchema = z.object({
  title: z.string(),
  description: z.string(),
});

export const techChipSchema = z.object({
  label: z.string(),
  short: z.string(),
  category: z.string(),
});

export const ctaSchema = z.object({
  headline: z.string(),
  subcopy: z.string(),
  primaryCta: z.string(),
  secondaryCta: z.string(),
  badges: z.array(z.string()),
});

export const companySchema = z.object({
  name: z.string(),
  tagline: z.string(),
  email: z.string(),
  whatsapp: z.string(),
  location: z.string(),
  social: z.object({
    linkedin: z.string().default("#"),
    x: z.string().default("#"),
    github: z.string().default("#"),
    instagram: z.string().default("#"),
    facebook: z.string().default("#"),
    youtube: z.string().default("#"),
    tiktok: z.string().default("#"),
  }),
});

/** Consultation booking. With no `url` the booking page sends people to the contact form instead. */
export const DEFAULT_BOOKING = {
  url: "",
  title: "Book a free consultation",
  intro: "Pick a time that suits you — 30 minutes on a video call, no obligation.",
  writeInstead: "Prefer to write? Send us a message",
};

export const bookingSchema = z
  .object({
    url: z.string().default(DEFAULT_BOOKING.url),
    title: z.string().default(DEFAULT_BOOKING.title),
    intro: z.string().default(DEFAULT_BOOKING.intro),
    writeInstead: z.string().default(DEFAULT_BOOKING.writeInstead),
  })
  .default(DEFAULT_BOOKING);

export const DEFAULT_NEWSLETTER = {
  title: "Field notes, once a month",
  text: "One short email with what we learned shipping real products. No spam; unsubscribe any time.",
  button: "Subscribe",
  success: "You're on the list — thanks!",
};

export const newsletterSchema = z
  .object({
    title: z.string().default(DEFAULT_NEWSLETTER.title),
    text: z.string().default(DEFAULT_NEWSLETTER.text),
    button: z.string().default(DEFAULT_NEWSLETTER.button),
    success: z.string().default(DEFAULT_NEWSLETTER.success),
  })
  .default(DEFAULT_NEWSLETTER);

/** Labels on /apps. An app with no store link shows the waitlist instead. */
export const DEFAULT_APPS_PAGE = {
  playStore: "Get it on Google Play",
  appStore: "Download on the App Store",
  caseStudy: "Read the story",
  comingSoon: "COMING SOON",
  waitlistText: "Leave your email and we'll tell you the day it launches.",
  waitlistButton: "Notify me",
  waitlistSuccess: "Done. We'll email you once, when it's out.",
};

export const appsPageSchema = z
  .object({
    playStore: z.string().default(DEFAULT_APPS_PAGE.playStore),
    appStore: z.string().default(DEFAULT_APPS_PAGE.appStore),
    caseStudy: z.string().default(DEFAULT_APPS_PAGE.caseStudy),
    comingSoon: z.string().default(DEFAULT_APPS_PAGE.comingSoon),
    waitlistText: z.string().default(DEFAULT_APPS_PAGE.waitlistText),
    waitlistButton: z.string().default(DEFAULT_APPS_PAGE.waitlistButton),
    waitlistSuccess: z.string().default(DEFAULT_APPS_PAGE.waitlistSuccess),
  })
  .default(DEFAULT_APPS_PAGE);

/** The automatic reply a contact-form sender gets. Fixed text on purpose: nothing the visitor typed goes into it. */
export const DEFAULT_LEAD_EMAILS = {
  autoReplySubject: "We got your message",
  autoReplyBody:
    "Thanks for getting in touch with Nesture Labs. Your message reached the team, and we reply to every enquiry within one business day.\n\nIf it's urgent, reply to this email.\n\n— The Nesture Labs team",
};

export const leadEmailsSchema = z
  .object({
    autoReplySubject: z.string().default(DEFAULT_LEAD_EMAILS.autoReplySubject),
    autoReplyBody: z.string().default(DEFAULT_LEAD_EMAILS.autoReplyBody),
  })
  .default(DEFAULT_LEAD_EMAILS);

/** The robot spider that carries the AI chat. "off" falls back to the plain round chat button. */
/**
 * The /estimate page. Prices are text so the admin editor can edit them; blank = not offered yet. The page
 * stays hidden (redirects to /contact) until at least one project type has a price.
 */
export const DEFAULT_ESTIMATOR = {
  title: "Estimate your project",
  intro: "Pick what you need and see a rough price range in seconds. The final quote follows a free consultation.",
  currency: "LKR",
  typeLabel: "What are we building?",
  featuresLabel: "What should it include?",
  timelineLabel: "How soon?",
  resultLabel: "Estimated range",
  disclaimer: "A rough guide, not a quote. Every project is priced properly once we understand it.",
  ctaButton: "Get a proper quote",
  successText: "Thanks — we'll send you a detailed quote within one business day.",
  ctaLink: "Not sure about budget? Get a rough estimate →",
  projectTypes: [
    { name: "Business website", min: "", max: "" },
    { name: "Web application", min: "", max: "" },
    { name: "Mobile app", min: "", max: "" },
    { name: "E-commerce store", min: "", max: "" },
    { name: "AI chatbot or agent", min: "", max: "" },
  ],
  features: [
    { name: "Admin panel / CMS", min: "", max: "" },
    { name: "Online payments", min: "", max: "" },
    { name: "User accounts & login", min: "", max: "" },
    { name: "AI assistant", min: "", max: "" },
    { name: "Multiple languages", min: "", max: "" },
    { name: "Third-party integrations", min: "", max: "" },
  ],
  timelines: [
    { name: "Standard", multiplier: "1" },
    { name: "Fast-track", multiplier: "1.25" },
    { name: "Flexible", multiplier: "0.9" },
  ],
};

const pricedItem = z.object({ name: z.string(), min: z.string().default(""), max: z.string().default("") });

export const estimatorSchema = z
  .object({
    title: z.string().default(DEFAULT_ESTIMATOR.title),
    intro: z.string().default(DEFAULT_ESTIMATOR.intro),
    currency: z.string().default(DEFAULT_ESTIMATOR.currency),
    typeLabel: z.string().default(DEFAULT_ESTIMATOR.typeLabel),
    featuresLabel: z.string().default(DEFAULT_ESTIMATOR.featuresLabel),
    timelineLabel: z.string().default(DEFAULT_ESTIMATOR.timelineLabel),
    resultLabel: z.string().default(DEFAULT_ESTIMATOR.resultLabel),
    disclaimer: z.string().default(DEFAULT_ESTIMATOR.disclaimer),
    ctaButton: z.string().default(DEFAULT_ESTIMATOR.ctaButton),
    successText: z.string().default(DEFAULT_ESTIMATOR.successText),
    ctaLink: z.string().default(DEFAULT_ESTIMATOR.ctaLink),
    projectTypes: z.array(pricedItem).default(DEFAULT_ESTIMATOR.projectTypes),
    features: z.array(pricedItem).default(DEFAULT_ESTIMATOR.features),
    timelines: z.array(z.object({ name: z.string(), multiplier: z.string().default("1") })).default(DEFAULT_ESTIMATOR.timelines),
  })
  .default(DEFAULT_ESTIMATOR);

/** Page-aware lines the robot offers ({title} = the page's heading). Empty = no hint on that kind of page. */
const DEFAULT_CHAT_SPIDER_HINTS = {
  caseStudy: "Want something like {title}? Ask me.",
  service: "Questions about {title}? Ask me.",
  blog: "Want to talk about this post? I'm here.",
  portfolio: "Ask me to show you any project.",
  contact: "Prefer to chat? Click me.",
};

export const DEFAULT_CHAT_SPIDER = {
  enabled: "on" as "on" | "off",
  greeting: "Hi! I'm the Nesture Labs robot. Click me to chat — or drag me around.",
  hints: DEFAULT_CHAT_SPIDER_HINTS,
};

export const chatSpiderSchema = z
  .object({
    enabled: z.enum(["on", "off"]).default("on"),
    greeting: z.string().default(DEFAULT_CHAT_SPIDER.greeting),
    hints: z
      .object({
        caseStudy: z.string().default(DEFAULT_CHAT_SPIDER_HINTS.caseStudy),
        service: z.string().default(DEFAULT_CHAT_SPIDER_HINTS.service),
        blog: z.string().default(DEFAULT_CHAT_SPIDER_HINTS.blog),
        portfolio: z.string().default(DEFAULT_CHAT_SPIDER_HINTS.portfolio),
        contact: z.string().default(DEFAULT_CHAT_SPIDER_HINTS.contact),
      })
      .default(DEFAULT_CHAT_SPIDER_HINTS),
  })
  .default(DEFAULT_CHAT_SPIDER);

export const siteContentSchema = z.object({
  hero: heroSchema,
  pillars: z.array(pillarSchema),
  howWeThink: howWeThinkSchema.default({}),
  problemsIntro: problemsIntroSchema.default({}),
  sections: sectionIntrosSchema,
  nav: navSchema,
  footer: footerSchema,
  seo: seoSchema,
  trustedStats: z.array(statSchema),
  resultStats: z.array(statSchema),
  services: z.array(serviceSchema),
  whyCards: z.array(whyCardSchema),
  process: z.array(processStepSchema),
  techStack: z.array(techChipSchema),
  cta: ctaSchema,
  company: companySchema,
  faq: z.array(z.object({ question: z.string(), answer: z.string() })),
  booking: bookingSchema,
  newsletter: newsletterSchema,
  appsPage: appsPageSchema,
  leadEmails: leadEmailsSchema,
  chatSpider: chatSpiderSchema,
  estimator: estimatorSchema,
  // Not edited in the Site Content editor: the admin's Sinhala page owns it (see translations.ts).
  translations: z
    .object({ si: z.record(z.object({ en: z.string(), si: z.string() })).default({}) })
    .default({}),
});

export type SiteContent = z.infer<typeof siteContentSchema>;
export type Hero = z.infer<typeof heroSchema>;
export type HowWeThink = z.infer<typeof howWeThinkSchema>;
export type ProblemsIntro = z.infer<typeof problemsIntroSchema>;
export type Service = z.infer<typeof serviceSchema>;
export type Stat = z.infer<typeof statSchema>;

/** A blog post as the website renders it. Posts live in their own table; `body` is markdown. */
export type BlogPostRecord = {
  id: string;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  body: string;
  coverImageUrl?: string | null;
  /** YYYY-MM-DD */
  publishedOn: string;
};

export type ProjectRecord = {
  id: string;
  title: string;
  sector: string;
  category: string;
  summary: string;
  stack: string[];
  result?: string | null;
  imageUrl?: string | null;
  liveUrl?: string | null;
  /** Markdown case study for /portfolio/[slug]; without one the page shows the summary alone. */
  body?: string;
  /** Client work, or one of our own products. */
  kind?: "client" | "product";
  /** Our own apps only (/apps): https store links and screenshot URLs. */
  playStoreUrl?: string | null;
  appStoreUrl?: string | null;
  screenshots?: string[];
  order: number;
  published: boolean;
};

export type TestimonialRecord = {
  id: string;
  quote: string;
  clientName: string;
  role: string;
  company: string;
  rating: number;
  avatarUrl?: string | null;
  order: number;
  published: boolean;
};

export type FaqRecord = {
  id: string;
  question: string;
  answer: string;
  order: number;
  published: boolean;
};
