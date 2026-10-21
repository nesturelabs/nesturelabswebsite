import type { SiteContent } from "./types";

export const defaultSiteContent: SiteContent = {
  hero: {
    eyebrow: "NESTURE LABS",
    headline: "Building Tomorrow's AI Systems that",
    typedWords: ["Scale.", "Convert.", "Never Sleep."],
    subcopy:
      "Ready to transform your ideas into reality? Let's discuss your project and create something amazing together.",
    primaryCta: "Start Your Project",
    secondaryCta: "Watch Our Demo",
  },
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
      description: "Sites and platforms engineered to load fast and rank on merit.",
      bullets: ["Next.js and Laravel builds", "Headless CMS integration", "Core Web Vitals tuning", "Accessibility to WCAG AA"],
      icon: "web",
    },
    {
      index: "02",
      problem: "No mobile app",
      title: "Mobile Development",
      description: "Native-feeling apps from a single maintained codebase.",
      bullets: ["Flutter and React Native", "App Store and Play releases", "Offline-first data sync", "Push and in-app messaging"],
      icon: "mobile",
    },
    {
      index: "03",
      problem: "Manual work",
      title: "AI & Automation",
      description: "Agents and pipelines that retire the repetitive work.",
      bullets: ["LLM agents and tool use", "RAG over your own data", "Document and intake automation", "Human-in-the-loop review"],
      icon: "ai",
    },
    {
      index: "04",
      problem: "Confusing UX",
      title: "UI/UX Design",
      description: "Interfaces that make complex data obvious on first use.",
      bullets: ["Flows and prototypes", "Design systems in code", "Usability testing rounds", "Accessibility review"],
      icon: "design",
    },
    {
      index: "05",
      problem: "Downtime",
      title: "Cloud & DevOps",
      description: "Infrastructure sized to your traffic, with quiet failover.",
      bullets: ["AWS and Cloudflare", "Containers and orchestration", "CI/CD pipelines", "Monitoring and alerting"],
      icon: "cloud",
    },
    {
      index: "06",
      problem: "Breakages",
      title: "Support & Maintenance",
      description: "Patching, upgrades and a channel that answers.",
      bullets: ["Defined response windows", "Dependency and security patching", "Backups and restore drills", "Quarterly health reports"],
      icon: "support",
    },
    {
      index: "07",
      problem: "No leads",
      title: "Digital Marketing",
      description: "Search and paid social measured in booked calls.",
      bullets: ["Technical SEO and schema", "Content that earns the click", "Paid social and search", "Attribution you can audit"],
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
