// Run: npx tsx apps/web/src/components/robospider/content.check.ts
import assert from "node:assert/strict";
import { defaultSiteContent, siteContentSchema } from "@nesturelabs/content";

// Content saved before the chat spider existed must still parse, with the spider on.
const older: Record<string, unknown> = { ...defaultSiteContent };
delete older.chatSpider;
const parsed = siteContentSchema.parse(older);
assert.equal(parsed.chatSpider.enabled, "on");
assert.ok(parsed.chatSpider.greeting.length > 0, "default greeting");

// Page hints exist with defaults, so saved content from before them still gets them.
assert.ok(parsed.chatSpider.hints.caseStudy.includes("{title}"), "case-study hint default");
assert.ok(parsed.chatSpider.hints.portfolio.length > 0, "portfolio hint default");
const partial = siteContentSchema.parse({ ...older, chatSpider: { enabled: "on", hints: { blog: "" } } });
assert.equal(partial.chatSpider.hints.blog, "", "a cleared hint stays cleared");
assert.ok(partial.chatSpider.hints.caseStudy.length > 0, "the other hints keep their defaults");

// Switching it off keeps the default greeting.
const off = siteContentSchema.parse({ ...older, chatSpider: { enabled: "off" } });
assert.equal(off.chatSpider.enabled, "off");
assert.equal(off.chatSpider.greeting, parsed.chatSpider.greeting);

// Anything but on/off is rejected rather than silently treated as on.
assert.equal(siteContentSchema.safeParse({ ...older, chatSpider: { enabled: "maybe" } }).success, false);

console.log("content checks passed");
