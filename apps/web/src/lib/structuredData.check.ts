// Run: npx tsx apps/web/src/lib/structuredData.check.ts
import assert from "node:assert/strict";
import { articleLd, faqLd, jsonLdString, softwareLd } from "./structuredData";

// Plain JSON, as the page will serve it.
const plain = (x: unknown) => JSON.parse(JSON.stringify(x));
const site = { url: "https://nesturelabs.com", name: "Nesture Labs" };

// Editors write this text: nothing in it may close the <script> tag it is placed in.
const s = jsonLdString({ name: "</script><script>alert(1)</script>" });
assert.ok(!s.includes("</script>") && !s.includes("<"), "no raw < in the output");
assert.equal(JSON.parse(s).name, "</script><script>alert(1)</script>", "still the same data once parsed");

const post = { slug: "x", title: "T", excerpt: "E", publishedOn: "2026-09-12", coverImageUrl: null as string | null };
const a = plain(articleLd(post, site));
assert.equal(a["@type"], "Article");
assert.equal(a.headline, "T");
assert.equal(a.datePublished, "2026-09-12");
assert.equal(a.mainEntityOfPage, "https://nesturelabs.com/blog/x");
assert.equal(a.publisher.name, "Nesture Labs");
assert.equal("image" in a, false, "no cover, no image");
assert.equal(plain(articleLd({ ...post, coverImageUrl: "https://x.supabase.co/a.png" }, site)).image, "https://x.supabase.co/a.png");

const app = plain(softwareLd({ title: "DocScan", summary: "Scanner", category: "mobile", kind: "product" }, "docscan", site));
assert.equal(app["@type"], "SoftwareApplication");
assert.equal(app.applicationCategory, "MobileApplication");
assert.equal(app.url, "https://nesturelabs.com/portfolio/docscan");
assert.equal(softwareLd({ title: "Site", summary: "S", category: "web", kind: "client" }, "site", site), null, "client work is not our software");
assert.equal(plain(softwareLd({ title: "W", summary: "S", category: "web", kind: "product" }, "w", site)).applicationCategory, "WebApplication");

const f = plain(faqLd([{ question: "Q1?", answer: "A1" }, { question: "Q2?", answer: "A2" }]));
assert.equal(f["@type"], "FAQPage");
assert.equal(f.mainEntity.length, 2);
assert.deepEqual(f.mainEntity[0], { "@type": "Question", name: "Q1?", acceptedAnswer: { "@type": "Answer", text: "A1" } });
assert.equal(faqLd([]), null, "no questions, no block");

console.log("structured data checks passed");
