// Run: npx tsx packages/content/src/securityHeaders.check.ts
import assert from "node:assert/strict";
import { securityHeaders } from "./securityHeaders";

const header = (name: string, dev = false) => securityHeaders(dev).find((h) => h.key === name)?.value ?? "";
const csp = header("Content-Security-Policy");

for (const rule of ["default-src 'self'", "frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'", "form-action 'self'"]) {
  assert.ok(csp.includes(rule), `missing ${rule}`);
}
assert.ok(!csp.includes("unsafe-eval"), "eval is for the dev server only");
assert.ok(!/script-src[^;]*https:/.test(csp), "no third-party scripts");
assert.ok(header("Content-Security-Policy", true).includes("'unsafe-eval'"));
assert.equal(header("X-Frame-Options"), "DENY");
assert.equal(header("X-Content-Type-Options"), "nosniff");
assert.ok(header("Permissions-Policy").includes("camera=()"));
console.log("security header checks passed");
