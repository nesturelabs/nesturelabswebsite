import { DEFAULT_BOOKING, DEFAULT_FOOTER, DEFAULT_LEAD_EMAILS, DEFAULT_NAV, DEFAULT_NEWSLETTER, DEFAULT_SECTION_INTROS, DEFAULT_SEO, type BlogPostRecord, type SiteContent, type ProjectRecord } from "./types";

export const defaultSiteContent: SiteContent = {
  hero: {
    eyebrow: "WEB · MOBILE · AI · DIGITAL MARKETING",
    headline: "Experts In",
    typedWords: ["Web App Development.", "Mobile App Development.", "AI Solutions Development.", "Digital Marketing."],
    subcopy:
      "Websites, mobile apps, AI agents and the campaigns behind them — designed, built and shipped by one team.",
    primaryCta: "Start Your Project",
    secondaryCta: "Watch Our Demo",
  },
  howWeThink: {
    eyebrow: "02 / HOW WE THINK",
    headline: "Every product starts with a strong structure.",
    subcopy:
      "We build the frame before the surface: the anchor points, then the spokes, then the tight spiral that holds it all under load.",
    steps: ["Bridge thread", "Y-frame", "Frame threads", "Radials", "Auxiliary spiral", "Capture spiral"],
  },
  problemsIntro: {
    eyebrow: "03 / PROBLEMS WE SOLVE",
    headline: "Every problem, wrapped and turned into a service.",
    subcopy: "Eight disciplines, one team. We bind the problem, then ship the thing that replaces it.",
  },
  sections: DEFAULT_SECTION_INTROS,
  nav: DEFAULT_NAV,
  footer: DEFAULT_FOOTER,
  seo: DEFAULT_SEO,
  booking: DEFAULT_BOOKING,
  newsletter: DEFAULT_NEWSLETTER,
  leadEmails: DEFAULT_LEAD_EMAILS,
  pillars: [
    {
      title: "Web App Development",
      description: "Fast, accessible products that hold up under real traffic.",
      icon: "web",
    },
    {
      title: "Mobile App Development",
      description: "One codebase, two stores, releases that do not break.",
      icon: "mobile",
    },
    {
      title: "AI Solutions Development",
      description: "Agents that take the repetitive work off your team.",
      icon: "ai",
    },
    {
      title: "Digital Marketing",
      description: "Campaigns measured in booked calls, not likes.",
      icon: "marketing",
    },
  ],
  trustedStats: [
    { label: "Projects Completed", value: "60+" },
    { label: "Happy Clients", value: "45+" },
    { label: "Success Rate", value: "98%" },
    { label: "Years Experience", value: "6" },
  ],
  resultStats: [
    { label: "Projects Delivered", value: "60+" },
    { label: "Happy Clients", value: "45+" },
    { label: "Years Experience", value: "6" },
    { label: "Countries Served", value: "9" },
  ],
  services: [
    {
      index: "01",
      problem: "Slow website",
      title: "Web Development",
      description: "Fast, accessible sites that load in under a second.",
      bullets: ["Next.js", "Laravel"],
      icon: "web",
    },
    {
      index: "02",
      problem: "Broken app",
      title: "Mobile Apps",
      description: "One codebase, two stores, releases that do not break.",
      bullets: ["Flutter", "React Native"],
      icon: "mobile",
    },
    {
      index: "03",
      problem: "Manual work",
      title: "AI Solutions & Agents",
      description: "Agents that handle the work your team should never touch again.",
      bullets: ["LLM", "RAG"],
      icon: "ai",
    },
    {
      index: "04",
      problem: "Messy data",
      title: "UI/UX Design",
      description: "Interfaces that make complex data obvious on first use.",
      bullets: ["Figma", "Design systems"],
      icon: "design",
    },
    {
      index: "05",
      problem: "Downtime",
      title: "Cloud & Hosting",
      description: "Infrastructure sized to your traffic, with quiet failover.",
      bullets: ["AWS", "Cloudflare"],
      icon: "cloud",
    },
    {
      index: "06",
      problem: "Security holes",
      title: "DevOps",
      description: "Pipelines, monitoring and patching so shipping is routine.",
      bullets: ["Docker", "CI/CD"],
      icon: "devops",
    },
    {
      index: "07",
      problem: "Poor SEO",
      title: "SEO & Content",
      description: "Technical fixes plus content that earns the click.",
      bullets: ["Core Web Vitals", "Schema"],
      icon: "seo",
    },
    {
      index: "08",
      problem: "No leads",
      title: "Social Media Marketing",
      description: "Campaigns measured in booked calls, not likes.",
      bullets: ["Paid social", "Creative"],
      icon: "marketing",
    },
  ],
  whyCards: [
    { title: "Full-Stack Expertise", description: "Design, frontend, backend and infrastructure sit in one team. Nothing gets lost in a handover." },
    { title: "Startup Friendly", description: "Scope sized to a runway. We build the version that proves the idea, then the one that scales." },
    { title: "Agile Methodology", description: "Two-week increments you can open and click. Priorities can change between them, not inside them." },
    { title: "AI-Driven Solutions", description: "Models used where they earn their keep, with evaluation and a human check on the path." },
    { title: "24/7 Support", description: "One shared channel with the people who built it, and response windows written into the contract." },
    { title: "Enterprise Security", description: "Least-privilege access, audited dependencies and secrets that never live in a repository." },
  ],
  process: [
    { title: "Discover", description: "We map the business before the build: goals, constraints and what already works." },
    { title: "Design", description: "Flows and screens reviewed with you in the browser, not as flat pictures." },
    { title: "Develop", description: "Two-week increments you can open, click and comment on as they land." },
    { title: "Test", description: "Automated suites plus real-device passes, run before anything reaches your users." },
    { title: "Deploy", description: "Staged rollout behind flags, with a rollback path we have already rehearsed." },
    { title: "Support", description: "Monitoring, patching and iteration once real traffic starts arriving." },
  ],
  techStack: [
    { label: "React", short: "Re", category: "FRONTEND" },
    { label: "Next.js", short: "Nx", category: "FRONTEND" },
    { label: "Node.js", short: "No", category: "BACKEND" },
    { label: "Python", short: "Py", category: "BACKEND" },
    { label: "Flutter", short: "Fl", category: "MOBILE" },
    { label: "TensorFlow", short: "Tf", category: "AI" },
    { label: "MongoDB", short: "Mg", category: "DATABASE" },
    { label: "PostgreSQL", short: "Pg", category: "DATABASE" },
    { label: "AWS", short: "Aw", category: "CLOUD" },
    { label: "Docker", short: "Dk", category: "CLOUD" },
    { label: "Kubernetes", short: "K8", category: "CLOUD" },
    { label: "Firebase", short: "Fb", category: "BACKEND" },
  ],
  cta: {
    headline: "Let's Build the Future Together",
    subcopy:
      "Ready to transform your ideas into reality? Let's discuss your project and create something amazing together.",
    primaryCta: "Book a Free Consultation",
    secondaryCta: "View Our Work",
    badges: ["FREE CONSULTATION", "NO OBLIGATION QUOTE", "24/7 SUPPORT"],
  },
  company: {
    name: "Nesture Labs",
    tagline: "Web, mobile and AI solutions that scale with you. Built in Colombo, shipped worldwide.",
    email: "info@nesturelabs.com",
    whatsapp: "+94 00 000 0000",
    location: "Colombo, Sri Lanka",
    social: { linkedin: "#", x: "#", github: "#", instagram: "#" },
  },
  faq: [
    {
      question: "How do you price work?",
      answer:
        "Fixed price for defined scope, monthly retainer for ongoing product work. You get the estimate broken down by phase before anything starts.",
    },
    {
      question: "How long does a typical project take?",
      answer:
        "A marketing site runs four to six weeks. A product build with accounts, payments and an admin panel is usually three to five months, split into two-week increments you review as they land.",
    },
    {
      question: "What happens after launch?",
      answer:
        "Monitoring and patching continue on a support plan with defined response windows, and we keep iterating on what the analytics show once real users arrive.",
    },
    {
      question: "Who owns the code and the accounts?",
      answer:
        "You do, from day one. Repositories, cloud accounts and domains are in your name, and handover includes the documentation to run them without us.",
    },
    {
      question: "What does your process look like week to week?",
      answer:
        "A short written update on Monday, a working build to click on Friday, and one shared channel in between. Priorities can change between increments, not inside them.",
    },
    {
      question: "Can you work across our time zone?",
      answer:
        "We are based in Colombo and hold overlap hours that suit your working day, with written handoffs so progress never waits for a call.",
    },
  ],
};

/** Shown on the public site whenever the database has no projects yet (and
 * used to seed the database the first time), so Selected Work is never empty. */
export const defaultProjects: ProjectRecord[] = [
  {
    id: "orbit-logistics-platform",
    title: "Orbit Logistics Platform",
    sector: "Logistics",
    category: "web",
    summary: "Replaced spreadsheet dispatch with a real-time fleet dashboard.",
    stack: ["Next.js", "PostgreSQL", "AWS"],
    result: "42% faster dispatch",
    imageUrl: null,
    liveUrl: null,
    order: 0,
    published: true,
  },
  {
    id: "finch-banking-app",
    title: "Finch Banking App",
    sector: "Fintech",
    category: "mobile",
    summary: "Cross-platform mobile banking app with biometric auth.",
    stack: ["Flutter", "Node.js"],
    result: "4.8★ store rating",
    imageUrl: null,
    liveUrl: null,
    order: 1,
    published: true,
  },
  {
    id: "clarity-support-agent",
    title: "Clarity Support Agent",
    sector: "SaaS",
    category: "ai",
    summary: "LLM agent that resolves 60% of tier-1 support tickets.",
    stack: ["Python", "LangChain", "RAG"],
    result: "60% ticket deflection",
    imageUrl: null,
    liveUrl: null,
    order: 2,
    published: true,
  },
  {
    id: "meridian-cloud-migration",
    title: "Meridian Cloud Migration",
    sector: "Enterprise",
    category: "cloud",
    summary: "Moved a monolith to containers with a zero-downtime cutover.",
    stack: ["Docker", "Kubernetes", "AWS"],
    result: "99.98% uptime since",
    imageUrl: null,
    liveUrl: null,
    order: 3,
    published: true,
  },
  {
    id: "lumen-retail-storefront",
    title: "Lumen Retail Storefront",
    sector: "E-commerce",
    category: "web",
    summary: "Headless storefront rebuild that cut checkout drop-off in half.",
    stack: ["Next.js", "Shopify", "Cloudflare"],
    result: "2.1x conversion rate",
    imageUrl: null,
    liveUrl: null,
    order: 4,
    published: true,
  },
  {
    id: "pathfinder-field-app",
    title: "Pathfinder Field App",
    sector: "Field Services",
    category: "mobile",
    summary: "Offline-first job scheduling app for crews working without signal.",
    stack: ["React Native", "Firebase"],
    result: "30% fewer missed visits",
    imageUrl: null,
    liveUrl: null,
    order: 5,
    published: true,
  },
];

/** Shown when the blog_posts table can't be read. Slugs follow the same rule the migration uses. */
export const defaultBlogPosts: BlogPostRecord[] = [
  {
    id: "default-cwv-2026",
    slug: "core-web-vitals-in-2026-what-still-moves-the-needle",
    category: "web",
    title: "Core Web Vitals in 2026: what still moves the needle",
    excerpt: "A practical checklist for LCP, INP and CLS that holds up under real traffic, not just lab scores.",
    publishedOn: "2026-09-12",
    body: `Lab scores are easy to game and easy to lose. What matters is the field data your real visitors generate, and that is where most of our performance work starts.

## Largest Contentful Paint

Find the element that actually is the LCP on your key templates — it is rarely what people assume. Then make sure nothing stands between the browser and that element:

- Serve the hero image from the same origin, in a modern format, at the size it renders.
- Preload it, and never lazy-load anything above the fold.
- Keep server response time under 200ms; a slow TTFB caps everything after it.

## Interaction to Next Paint

INP punishes long tasks on the main thread. Break up heavy work, defer third-party scripts until after the page is interactive, and audit every analytics and chat widget you load.

## Cumulative Layout Shift

Reserve space for anything that arrives late: images, embeds, ads, cookie banners and web fonts. Most CLS we fix is a missing width and height.

Measure in the field, fix the template that hurts the most users, and repeat.`,
  },
  {
    id: "default-rag-vs-finetuning",
    slug: "rag-vs-fine-tuning-how-we-actually-decide",
    category: "ai",
    title: "RAG vs fine-tuning: how we actually decide",
    excerpt: "The questions we ask before reaching for either approach, with examples from recent client builds.",
    publishedOn: "2026-08-28",
    body: `Most teams ask which approach is better. The useful question is what problem you actually have.

## Start with retrieval

If the model needs to know things — your products, policies, tickets, documents — retrieval is almost always the first answer. It keeps knowledge current without retraining, it lets you cite sources, and it is far cheaper to iterate on.

## Reach for fine-tuning when behaviour is the problem

Fine-tuning earns its cost when the model knows enough but behaves wrong: the wrong tone, an output format it keeps breaking, or a narrow task where a smaller tuned model beats a larger general one on latency and price.

## The questions we ask

- Does the answer depend on information that changes? Use retrieval.
- Do you need to show where an answer came from? Use retrieval.
- Is the failure about style or format, not facts? Consider fine-tuning.
- Have you exhausted prompting and examples first? Do that before either.

In practice, most production systems we ship use retrieval, careful prompting, and evaluation — and only occasionally a fine-tuned model on top.`,
  },
  {
    id: "default-mobile-release",
    slug: "shipping-mobile-releases-without-the-app-store-review-panic",
    category: "mobile",
    title: "Shipping mobile releases without the App Store review panic",
    excerpt: "A release checklist that keeps Flutter and React Native apps out of rejection purgatory.",
    publishedOn: "2026-08-05",
    body: `A rejected build two days before a launch is avoidable. Almost every rejection we see traces back to a handful of repeat causes.

## Before you submit

- Give reviewers a working demo account, and check it still works the day you submit.
- Make sure every permission prompt explains why you need it, in plain language.
- Remove placeholder content, broken links and test screens.
- Confirm any in-app purchase flows use the platform's own billing where required.

## Ship behind flags

Release the binary with new features switched off, then turn them on remotely once it is live. A review then only ever sees a stable build, and you decide when users see the change.

## Stage the rollout

Use phased releases. Watch crash rates and key flows for the first few percent of users before going wide, and keep the previous build ready to resume.

With a checklist and flags, release day becomes a non-event — which is exactly what it should be.`,
  },
];
