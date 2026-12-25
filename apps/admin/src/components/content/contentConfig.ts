import { defaultSiteContent, STAT_SOURCES, type SiteContent } from "@nesturelabs/content";

/**
 * Which content groups get their own section, in the order they appear on the
 * public site. `faq` is deliberately absent: it has its own database table and
 * its own screen in the sidebar, and the copy in this JSON is only the fallback
 * used when that table can't be read — editing it here would look like editing
 * the live FAQ when it isn't.
 */
export const SECTIONS: { key: keyof SiteContent; title: string; description?: string }[] = [
  { key: "hero", title: "Hero", description: "The headline block at the top of the homepage." },
  { key: "pillars", title: "Hero pillars", description: "The four cards directly under the hero." },
  { key: "howWeThink", title: "How we think", description: "The web-weaving section and its step list." },
  { key: "problemsIntro", title: "Problems we solve", description: "Intro copy above the cocoon grid." },
  { key: "sections", title: "Section intros", description: "Eyebrow, heading and intro above every other section, here and on the standalone pages. Leave the intro empty to hide it." },
  { key: "services", title: "Services", description: "Drives the homepage, /services, and every /services/[slug] page." },
  { key: "whyCards", title: "Why us", description: "Also shown on /about." },
  { key: "process", title: "Process", description: "Also shown on /about and /services." },
  { key: "trustedStats", title: "Trusted stats" },
  { key: "resultStats", title: "Result stats" },
  { key: "techStack", title: "Tech stack" },
  { key: "cta", title: "Call to action", description: "Also shown on /contact." },
  { key: "company", title: "Company", description: "Used across the header, footer and contact details." },
  { key: "nav", title: "Navigation", description: "The header links and the button beside them." },
  { key: "footer", title: "Footer", description: "Link columns and the note in the bottom bar. Contact details come from Company." },
  { key: "seo", title: "SEO", description: "Browser-tab title and search description for each page. The site name is added after every title except Home's." },
  { key: "booking", title: "Booking", description: "The /book page. Paste your Cal.com or Calendly link to turn it on; while it's empty, booking buttons go to the contact form." },
  { key: "newsletter", title: "Newsletter", description: "The signup box in the footer and under blog posts. Subscribers are listed under Newsletter in the sidebar." },
  { key: "appsPage", title: "Our Apps page", description: "Labels on /apps. The page lists projects marked \"Our product\"; one with no store link shows a notify-me box, and signups are listed under Newsletter." },
  { key: "estimator", title: "Cost estimator", description: "The /estimate page. It stays hidden until at least one project type has a price. Visitors see the range and can ask for a quote; the request lands in Messages." },
  { key: "chatSpider", title: "Chat spider", description: "The robot spider that carries the AI chat. Turn it off to fall back to the plain chat button; the greeting appears once per visit." },
  { key: "leadEmails", title: "Lead emails", description: "The automatic reply a contact-form sender receives. Emails only go out once RESEND_API_KEY is set on the server." },
];

/**
 * Per-field overrides, keyed by path with array indices stripped — so
 * `services.description` covers every service. Anything not listed here falls
 * back to a label derived from the key and a single-line input.
 */
export const FIELDS: Record<string, { label?: string; multiline?: boolean; help?: string; options?: { value: string; label: string }[] }> = {
  // `*.key` applies to that key under any parent; an exact path still wins.
  "*.subcopy": { multiline: true },
  "*.description": { multiline: true },
  "nav.cta": { label: "Button" },
  "footer.note": { label: "Bottom note" },
  "sections.faq": { label: "FAQ" },
  "hero.typedWords": { label: "Typed words", help: "Cycled one at a time after the headline." },
  "hero.primaryCta": { label: "Primary button" },
  "hero.secondaryCta": { label: "Secondary button" },
  "howWeThink.steps": { help: "The numbered list beside the web." },
  "pillars.icon": { help: "Icon key — must match one the site knows how to render." },
  "services.index": { label: "Number", help: "Shown as the card's index, e.g. 01." },
  "services.problem": { help: "The problem this service answers, shown above the title." },
  "services.bullets": { help: "Short tags listed under the description." },
  "services.icon": { help: "Icon key — also selects which projects count as related work." },
  "techStack.short": { label: "Short label", help: "Used where space is tight." },
  "cta.primaryCta": { label: "Primary button" },
  "cta.secondaryCta": { label: "Secondary button" },
  "cta.badges": { help: "Reassurance chips under the buttons." },
  "company.whatsapp": { label: "WhatsApp" },
  "company.social.x": { label: "X" },
  "company.social.youtube": { label: "YouTube" },
  "company.social.tiktok": { label: "TikTok" },
  "company.social.linkedin": { label: "LinkedIn" },
  "company.social.github": { label: "GitHub" },
  "*.auto": {
    label: "Count automatically",
    options: Object.entries(STAT_SOURCES).map(([value, label]) => ({ value, label })),
    help: "Anything but \"Off\" replaces the value with a live count, so it grows as you add projects or posts. The value then works as a suffix, e.g. + (or leave it empty).",
  },
  "*.since": { label: "Since year", help: "Only for \"Years since\": the year we started, e.g. 2021." },
  "booking.url": { label: "Booking link", help: "Your public scheduling page, e.g. https://cal.com/nesturelabs/consultation. Must start with https://." },
  "booking.intro": { multiline: true },
  "booking.writeInstead": { label: "Contact-form link text" },
  "newsletter.text": { multiline: true },
  "newsletter.success": { label: "Thank-you message" },
  "estimator.currency": { help: "Three-letter currency code, e.g. LKR or USD." },
  "estimator.intro": { multiline: true },
  "estimator.disclaimer": { multiline: true },
  "estimator.ctaLink": { label: "Link under the contact form", help: "Shown in the call-to-action once the estimator is live." },
  "estimator.projectTypes": { help: "Base price range for each kind of project. Leave both prices empty to hide one." },
  "estimator.features": { help: "Added on top of the project type when ticked. Leave both prices empty to hide one." },
  "estimator.projectTypes.min": { label: "From", help: "Numbers only, e.g. 150000 (commas are fine)." },
  "estimator.projectTypes.max": { label: "To" },
  "estimator.features.min": { label: "From" },
  "estimator.features.max": { label: "To" },
  "estimator.timelines.multiplier": { label: "Price multiplier", help: "1 = normal price, 1.25 = 25% more, 0.9 = 10% less." },
  "chatSpider.enabled": {
    label: "Robot spider",
    options: [
      { value: "on", label: "On — the robot spider is the chat" },
      { value: "off", label: "Off — plain chat button" },
    ],
  },
  "chatSpider.hints": { help: "What the robot offers on each kind of page, once per visit. {title} becomes the page heading. Leave a line empty for no hint there." },
  "chatSpider.hints.caseStudy": { label: "On a case study" },
  "chatSpider.hints.service": { label: "On a service page" },
  "chatSpider.hints.blog": { label: "On a blog post" },
  "chatSpider.hints.portfolio": { label: "On the portfolio" },
  "chatSpider.hints.contact": { label: "On the contact page" },
  "chatSpider.greeting": { label: "Greeting bubble", multiline: true, help: "Shown once per visit beside the spider. Keep it short." },
  "leadEmails.autoReplySubject": { label: "Auto-reply subject" },
  "leadEmails.autoReplyBody": { label: "Auto-reply text", multiline: true, help: "Plain text. Sent from the address in LEADS_FROM_EMAIL." },
};

/** Exact path first, then a `*.key` wildcard on the last segment. */
export function fieldConfig(path: string) {
  return FIELDS[path] ?? FIELDS[`*.${path.slice(path.lastIndexOf(".") + 1)}`];
}

/** Which field identifies an item in a collapsed list row. */
const TITLE_FIELDS = ["title", "label", "headline", "question", "name"];

export function itemSummary(item: unknown, index: number): string {
  if (typeof item === "string") return item || `Item ${index + 1}`;
  if (item && typeof item === "object") {
    const record = item as Record<string, unknown>;
    for (const key of TITLE_FIELDS) {
      const value = record[key];
      if (typeof value === "string" && value.trim()) return value;
    }
  }
  return `Item ${index + 1}`;
}

/** "readTime" -> "Read time", "typedWords" -> "Typed words". */
export function labelFor(path: string, key: string): string {
  const override = fieldConfig(path)?.label;
  if (override) return override;
  const spaced = key.replace(/([a-z0-9])([A-Z])/g, "$1 $2");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1).toLowerCase();
}

function blank(sample: unknown): unknown {
  if (typeof sample === "string") return "";
  if (Array.isArray(sample)) return [];
  if (sample && typeof sample === "object") {
    return Object.fromEntries(Object.entries(sample).map(([k, v]) => [k, blank(v)]));
  }
  return "";
}

/**
 * Blank templates for "Add item", derived from the shipped defaults rather than
 * hand-written: an empty array in the stored content carries no shape of its
 * own, and the defaults are guaranteed to hold one of everything.
 */
const TEMPLATES = new Map<string, unknown>();

(function collect(value: unknown, path: string) {
  if (Array.isArray(value)) {
    if (value.length > 0) {
      TEMPLATES.set(path, blank(value[0]));
      collect(value[0], path);
    }
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      collect(child, path ? `${path}.${key}` : key);
    }
  }
})(defaultSiteContent, "");

export function newItemFor(path: string): unknown {
  const template = TEMPLATES.get(path);
  return template === undefined ? "" : structuredClone(template);
}
