// Run: npx tsx apps/web/src/lib/framing.check.ts
import assert from "node:assert/strict";
import { framingAllowed } from "./framing";

const h = (o: Record<string, string>) => new Headers(o);
assert.equal(framingAllowed(h({})), true, "no headers: embeddable");
assert.equal(framingAllowed(h({ "x-frame-options": "DENY" })), false);
assert.equal(framingAllowed(h({ "x-frame-options": "sameorigin" })), false);
assert.equal(framingAllowed(h({ "content-security-policy": "default-src 'self'; frame-ancestors 'none'" })), false);
assert.equal(framingAllowed(h({ "content-security-policy": "frame-ancestors 'self'" })), false);
assert.equal(framingAllowed(h({ "content-security-policy": "frame-ancestors *" })), true);
assert.equal(framingAllowed(h({ "content-security-policy": "frame-ancestors 'self' https://nesturelabs.com" })), true);
assert.equal(framingAllowed(h({ "content-security-policy": "frame-ancestors https://*.nesturelabs.com" })), true);
assert.equal(framingAllowed(h({ "content-security-policy": "frame-ancestors https://nesturelabs.com.evil.io" })), false, "lookalike host");
assert.equal(framingAllowed(h({ "content-security-policy": "default-src 'self'" })), true, "CSP without frame-ancestors");
console.log("framing checks passed");
