// Run: npx tsx apps/web/src/components/robospider/hints.check.ts
import assert from "node:assert/strict";
import { pageHint } from "./hints";

const hints = {
  caseStudy: "Want something like {title}? Ask me.",
  service: "Questions about {title}? Ask me.",
  blog: "Want to talk about this post? I'm here.",
  portfolio: "Ask me to show you any project.",
  contact: "Prefer to chat? Click me.",
};

assert.equal(pageHint("/portfolio/docscan", "DocScan", hints), "Want something like DocScan? Ask me.");
assert.equal(pageHint("/services/web-development", "Web Development", hints), "Questions about Web Development? Ask me.");
assert.equal(pageHint("/blog/rag-vs-fine-tuning", "RAG vs fine-tuning", hints), "Want to talk about this post? I'm here.");
assert.equal(pageHint("/portfolio", "Built to carry weight.", hints), "Ask me to show you any project.");
assert.equal(pageHint("/contact", null, hints), "Prefer to chat? Click me.");

// Pages without a hint, and hints the admin cleared, stay quiet (the homepage has the greeting).
assert.equal(pageHint("/", "Experts In", hints), null);
assert.equal(pageHint("/about", "One team", hints), null);
assert.equal(pageHint("/portfolio/docscan", "DocScan", { ...hints, caseStudy: "  " }), null);

// A {title} hint with no title on the page is skipped rather than shown with a hole in it.
assert.equal(pageHint("/portfolio/docscan", null, hints), null);
// Long titles are cut so the bubble stays small.
const long = pageHint("/services/x", "A".repeat(100), hints)!;
assert.ok(long.length < 100 && long.includes("…"), long);

console.log("hints checks passed");
