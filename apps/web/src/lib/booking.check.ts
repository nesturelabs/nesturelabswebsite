// Run: npx tsx apps/web/src/lib/booking.check.ts
import assert from "node:assert/strict";
import { embedUrl } from "./booking";

assert.equal(embedUrl(""), null, "unset keeps booking off");
assert.equal(embedUrl("cal.com/nesturelabs"), null, "not a URL");
assert.equal(embedUrl("http://cal.com/nesturelabs"), null, "plain http refused");
assert.equal(embedUrl("javascript:alert(1)"), null, "script URL refused");
assert.equal(embedUrl("  https://cal.com/nesturelabs/30min "), "https://cal.com/nesturelabs/30min", "cal.com passes through, trimmed");
const c = new URL(embedUrl("https://calendly.com/nesturelabs/30min")!);
assert.equal(c.searchParams.get("embed_type"), "Inline", "calendly gets inline params");
assert.equal(c.hostname, "calendly.com");
console.log("booking checks passed");
