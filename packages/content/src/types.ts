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

export const statSchema = z.object({
  label: z.string(),
  value: z.string(),
});

export const serviceSchema = z.object({
  index: z.string(),
  problem: z.string(),
  title: z.string(),
  description: z.string(),
  bullets: z.array(z.string()),
  icon: z.string(),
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

export const blogPostSchema = z.object({
  category: z.string(),
  title: z.string(),
  excerpt: z.string(),
  date: z.string(),
  readTime: z.string(),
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
  }),
});

export const siteContentSchema = z.object({
  hero: heroSchema,
  pillars: z.array(pillarSchema),
  howWeThink: howWeThinkSchema.default({}),
  problemsIntro: problemsIntroSchema.default({}),
  sections: sectionIntrosSchema,
  trustedStats: z.array(statSchema),
  resultStats: z.array(statSchema),
  services: z.array(serviceSchema),
  whyCards: z.array(whyCardSchema),
  process: z.array(processStepSchema),
  techStack: z.array(techChipSchema),
  blogPosts: z.array(blogPostSchema),
  cta: ctaSchema,
  company: companySchema,
  faq: z.array(z.object({ question: z.string(), answer: z.string() })),
});

export type SiteContent = z.infer<typeof siteContentSchema>;
export type Hero = z.infer<typeof heroSchema>;
export type HowWeThink = z.infer<typeof howWeThinkSchema>;
export type ProblemsIntro = z.infer<typeof problemsIntroSchema>;
export type Service = z.infer<typeof serviceSchema>;
export type Stat = z.infer<typeof statSchema>;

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
