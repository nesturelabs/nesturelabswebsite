import { DEFAULT_APPS_PAGE, DEFAULT_BOOKING, DEFAULT_CHAT_SPIDER, DEFAULT_ESTIMATOR, DEFAULT_FOOTER, DEFAULT_LEAD_EMAILS, DEFAULT_NAV, DEFAULT_NEWSLETTER, DEFAULT_SECTION_INTROS, DEFAULT_SEO, type BlogPostRecord, type SiteContent, type ProjectRecord } from "./types";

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
  appsPage: DEFAULT_APPS_PAGE,
  leadEmails: DEFAULT_LEAD_EMAILS,
  chatSpider: DEFAULT_CHAT_SPIDER,
  estimator: DEFAULT_ESTIMATOR,
  translations: { si: {} },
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
  // Counted live from the projects and posts on the site, so they grow as work is added.
  trustedStats: [
    { label: "Projects Shipped", value: "", auto: "projects", since: "" },
    { label: "Client Projects", value: "", auto: "clientProjects", since: "" },
    { label: "Own Products", value: "", auto: "products", since: "" },
    { label: "Technologies", value: "", auto: "technologies", since: "" },
  ],
  resultStats: [
    { label: "Projects Delivered", value: "", auto: "projects", since: "" },
    { label: "Apps & Products Built", value: "", auto: "products", since: "" },
    { label: "Technologies", value: "", auto: "technologies", since: "" },
    { label: "Articles Published", value: "", auto: "blogPosts", since: "" },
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
    whatsapp: "+94 77 975 3202",
    location: "Colombo, Sri Lanka",
    social: {
      linkedin: "https://www.linkedin.com/company/nesturelabs",
      x: "https://twitter.com/nesturelabs",
      github: "https://github.com/nesturelabs",
      instagram: "https://www.instagram.com/nesturelabs/",
      facebook: "https://www.facebook.com/nesturelabs",
      youtube: "https://www.youtube.com/channel/UCESFHoRBzWd_Hx3v26lC44g",
      tiktok: "https://www.tiktok.com/@nesturelabs",
    },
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

/** Shown on the public site whenever the database can't be read (and used to seed it), so Selected Work
 * is never empty. Real work only: our own products, and client projects shown with the client's OK. */
export const defaultProjects: ProjectRecord[] = [
  {
    id: "docscan",
    title: "DocScan",
    sector: "Productivity",
    category: "mobile",
    kind: "product",
    summary: "A free, offline document scanner for Android — scan to PDF, copy text with on-device OCR, share anywhere.",
    stack: ["Kotlin", "Jetpack Compose", "ML Kit", "Android"],
    result: "100% offline · no account, no ads",
    imageUrl: null,
    liveUrl: null,
    body: `## The problem

Popular scanner apps want an account, show ads and upload your documents to their servers. For IDs, invoices and contracts, that is the wrong trade.

## What we built

DocScan scans, cleans up and stores documents entirely on the phone:

- **Multi-page capture** with automatic edge detection, perspective correction and colour, grayscale or black-and-white filters.
- **Import** photos (up to 30 at once) or existing PDFs, which become real, editable pages.
- **On-device OCR** to search and copy the text in any scan.
- **Merge** documents into one PDF, **print** to any printer, and send to WhatsApp in one tap.
- **Cloud upload** to Google Drive, OneDrive, Dropbox and others through Android's own file picker — no cloud keys inside the app and no account of ours.

## How it's built

Kotlin and Jetpack Compose, with Google's ML Kit document scanner and text recognition. Scans, PDFs and recognised text live in app-private storage and never leave the device unless you share them. No server, no analytics, no subscription.`,
    order: 0,
    published: true,
  },
  {
    id: "expense-tracker",
    title: "Expense Tracker",
    sector: "Personal finance",
    category: "mobile",
    kind: "product",
    summary: "A private, local-first money manager: transactions, budgets, recurring bills, loans and savings goals.",
    stack: ["React Native", "Expo", "TypeScript", "SQLite"],
    result: "Local-first · PIN & biometric lock",
    imageUrl: null,
    liveUrl: null,
    body: `## The problem

Most finance apps ask you to link a bank account or sign up before you can write down a single expense. Many people just want a fast, private ledger.

## What we built

Everything a household needs to see where the money goes:

- **Transactions** with category, payment method, notes and a receipt photo.
- **Monthly budgets** per category, with progress bars and over-budget warnings.
- **Recurring bills** that create themselves on schedule, with due-date reminders.
- **Loans and payables** that track money lent and owed, and record the payment when it's settled.
- **Savings goals**, analytics with a six-month trend, and a shareable monthly report.
- **Backup and restore** (JSON, plus CSV export), an optional PIN or biometric lock, and a home-screen widget.

## How it's built

React Native with Expo and TypeScript. Every record lives in a SQLite database on the device — no account, no server, no analytics.`,
    order: 1,
    published: true,
  },
  {
    id: "sonora",
    title: "Sonora",
    sector: "Music",
    category: "mobile",
    kind: "product",
    summary: "A minimal, classic music player for the songs on your phone, with a built-in listening tracker.",
    stack: ["Flutter", "Dart", "Riverpod", "just_audio"],
    result: "Gapless playback · 5 design themes",
    imageUrl: null,
    liveUrl: null,
    body: `## The idea

Streaming apps have pushed the humble local music player aside. Sonora is for people with their own music library who want a clean, fast player — and to see what they actually listen to.

## What it does

- **Gapless playback** with shuffle, repeat, background play and lock-screen controls.
- **A full library**: tracks, albums, artists, folders and playlists, with search across all of them.
- **Smart playlists** that maintain themselves: Favourites, Recently added, Most played and Never played.
- **Edit song info** inside the app without touching the files.
- **Five design languages** to choose the look that suits you.

## How it's built

Flutter with Riverpod for state and just_audio for playback. Playlists and listening history are stored on the device.`,
    order: 2,
    published: true,
  },
  {
    id: "quiet",
    title: "Quiet",
    sector: "Digital wellbeing",
    category: "mobile",
    kind: "product",
    summary: "A minimalist, text-only Android launcher that makes mindless phone use harder and purposeful use easier.",
    stack: ["Kotlin", "Android"],
    result: "Text-only home screen",
    imageUrl: null,
    liveUrl: null,
    body: `## The idea

Bright icons, badges and feeds pull you into your phone. Quiet replaces the home screen with something calmer.

## What it does

- **Plain text instead of icons**: a clock, the apps you choose, and nothing else.
- **Intentional friction**: no widgets, no feeds and no notification badges to tempt you.
- **Double-tap to lock**, and a full app list one gesture away when you genuinely need it.

Set it as your home app in a few seconds, and switch back whenever you like.

## How it's built

A native Android launcher written in Kotlin, asking only for the permissions a launcher needs.`,
    order: 3,
    published: true,
  },
  {
    id: "obsidia",
    title: "Obsidia",
    sector: "Personalisation",
    category: "mobile",
    kind: "product",
    summary: "A dark, minimal dashboard, launcher and widget set for Android — near-black cards with one accent colour.",
    stack: ["Kotlin", "Jetpack Compose", "Glance", "Hilt"],
    result: "27 widgets · 18 themes",
    imageUrl: null,
    liveUrl: null,
    body: `## The idea

A home screen that looks considered: near-black neumorphic cards, one accent colour per theme, a soft glow and thin outline icons.

## What it does

- **A scrolling dashboard** with clock, date strip, weather, battery and storage, a music player, quick toggles and shortcuts.
- **27 home-screen widgets**: clocks of every style, weather, photo, countdown and more.
- **A launcher** with a dock, a searchable app drawer and folders.
- **18 built-in themes and six styles** (neumorphism, glassmorphism, claymorphism and more), plus your own accent colour, corners and glow — shared by the app and every widget.

## How it's built

Kotlin with Jetpack Compose for the app and Glance for the widgets. Weather comes from Open-Meteo with no API key; every permission is optional and turns on just one feature.`,
    order: 4,
    published: true,
  },
  {
    id: "whiteshot",
    title: "WhiteShot",
    sector: "E-commerce tools",
    category: "ai",
    kind: "product",
    summary: "A camera app that photographs a product and returns it on a pure white background, processed on the phone.",
    stack: ["Kotlin", "CameraX", "ML Kit", "Jetpack Compose"],
    result: "Pure white backgrounds, on-device",
    imageUrl: null,
    liveUrl: null,
    body: `## The problem

Online shops and marketplaces want product photos on a clean white background. Getting that usually means a studio, or editing every photo by hand.

## What we built

WhiteShot does one job: take the photo, and get back the subject on pure white (#FFFFFF).

- **Point and shoot** with a guided viewfinder.
- **Compare, retake or save** straight to the gallery.

## How it's built

Kotlin with CameraX and Jetpack Compose. ML Kit's subject segmentation finds the subject on the device, then an eight-step pipeline cleans up the edges — despeckling, feathering and removing colour spill — before placing it on white. Nothing is uploaded.`,
    order: 5,
    published: true,
  },
  {
    id: "tuition-manager",
    title: "Tuition Manager",
    sector: "Education",
    category: "mobile",
    kind: "product",
    summary: "Attendance, monthly fees and outstanding payments for tuition classes — in Sinhala, fully offline.",
    stack: ["React Native", "Expo", "SQLite"],
    result: "Offline · Sinhala interface",
    imageUrl: null,
    liveUrl: null,
    body: `## The problem

Tuition teachers in Sri Lanka track attendance and fees in notebooks. Working out who still owes money, month after month, is slow and easy to get wrong.

## What we built

An app in Sinhala that keeps classes, students and payments in one place:

- **Attendance** for each class day, with "everyone present" in one tap.
- **Monthly fees** with full or partial payments, per-student concessions, and a running total of what is outstanding.
- **WhatsApp reminders** to parents for unpaid fees.
- **Backup and restore** to keep the data safe.

Billing follows the rules teachers actually use — a student is charged from the month they join, and leaving a class doesn't wipe what they still owe.

## How it's built

React Native with Expo and SQLite. No server, no account and no internet needed, so it costs nothing to run.`,
    order: 6,
    published: true,
  },
  {
    id: "charmthiekshana-com",
    title: "charmthiekshana.com",
    sector: "Personal brand",
    category: "web",
    kind: "client",
    summary: "A fast portfolio site with its own content management system for a freelance web and mobile developer.",
    stack: ["Next.js", "TypeScript", "MongoDB", "Vercel"],
    result: "Live site + admin CMS",
    imageUrl: null,
    liveUrl: "https://charmthiekshana.com",
    body: `## The brief

A freelance developer in Colombo needed a portfolio that wins work from search and can be updated without touching code.

## What we built

- **A server-rendered marketing site** built for search, with page metadata, structured data and fast load times.
- **A password-protected admin** for projects, services and content, so updates never need a developer.
- **Built-in analytics** to see which pages bring enquiries.

## How it's built

Next.js 15 in a Turborepo monorepo, with MongoDB Atlas for content and Vercel for hosting.`,
    order: 7,
    published: true,
  },
  {
    id: "verdania",
    title: "Verdania",
    sector: "E-commerce",
    category: "web",
    kind: "client",
    summary: "An online storefront for a premium anthurium and indoor-plant nursery, with cash-on-delivery ordering.",
    stack: ["React", "TypeScript", "Tailwind CSS", "Vite"],
    result: "Plant shop with cash on delivery",
    imageUrl: null,
    liveUrl: null,
    body: `## The brief

A Sri Lankan nursery specialising in anthuriums and indoor plants wanted to sell online to customers around Colombo.

## What we built

- **A plant catalogue** that shows off each variety with large, bright photography.
- **Simple ordering** with cash on delivery, which local customers prefer.
- **A care guide** that helps buyers keep their plants healthy — and brings in search traffic.
- **Search-friendly pages** with structured data for the business and its products.

## How it's built

React and TypeScript with Tailwind CSS, built with Vite.`,
    order: 8,
    published: true,
  },
  {
    id: "fbvdown",
    title: "FBVDown",
    sector: "Online tools",
    category: "web",
    kind: "client",
    summary: "A fast web tool for saving public Facebook videos in HD or SD — no login and no software to install.",
    stack: ["Web", "SEO"],
    result: "HD & SD downloads, no login",
    imageUrl: null,
    liveUrl: "https://fbvdown.com",
    body: `## The brief

A simple, fast utility site that works on any device and ranks for its search terms.

## What we built

- **Paste a link, pick a quality** — HD or SD — and download. No sign-up and nothing to install.
- **Works everywhere**, from phones to desktops.
- **Built for search**, with clear pages and metadata.`,
    order: 9,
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
