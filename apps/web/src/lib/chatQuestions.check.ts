// Run: npx tsx apps/web/src/lib/chatQuestions.check.ts
import assert from "node:assert/strict";
import { scrubQuestion } from "./chatQuestions";

// Contact details a visitor types belong in contact_submissions, never in this analytics table.
assert.equal(scrubQuestion("Can you email me at kasun.perera@gmail.com about pricing?"), "Can you email me at [removed] about pricing?");
assert.equal(scrubQuestion("Call me on +94 77 123 4567 tomorrow"), "Call me on [removed] tomorrow");
assert.equal(scrubQuestion("my number is 0771234567"), "my number is [removed]");
assert.equal(scrubQuestion("WhatsApp (077) 123-4567 please"), "WhatsApp [removed] please");
assert.equal(scrubQuestion("US office +1 (415) 555-0132"), "US office [removed]");

// A normal question passes through, whitespace tidied.
assert.equal(scrubQuestion("  How long does   a mobile app\n\ttake to build?  "), "How long does a mobile app take to build?");
// Short numbers are not phone numbers: years, prices, counts stay.
assert.equal(scrubQuestion("Can you build it by 2027 for LKR 450,000 with 3 screens?"), "Can you build it by 2027 for LKR 450,000 with 3 screens?");

// Over-length input is cut to 500.
assert.equal(scrubQuestion("a".repeat(800)).length, 500);
// Scrubbing happens before the cut, so a contact detail can't survive by straddling the limit.
const straddle = scrubQuestion(`${"a ".repeat(245)}reach me at someone@example.com`);
assert.ok(!straddle.includes("@") && straddle.length <= 500);
assert.equal(scrubQuestion("   "), "", "blank stays blank (the caller skips it)");

console.log("chat question checks passed");
