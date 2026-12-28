// Run: npx tsx apps/admin/src/lib/login.check.ts
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import { createRateLimiter } from "@nesturelabs/content";
import { checkLogin } from "./login";

async function main() {
  const user = { id: "1", email: "a@example.test", name: "A", passwordHash: await bcrypt.hash("right-password", 12) };
  const findUser = async (email: string) => (email === user.email ? user : null);
  const limiter = createRateLimiter({ limit: 3, windowMs: 60_000 });
  const attempt = (email: string, password: string, ip = "198.51.100.1") => checkLogin({ email, password, ip }, { limiter, findUser });

  assert.equal(await attempt(user.email, "right-password"), user);
  assert.equal(await attempt(user.email, "wrong"), null);

  // An email with no account must cost a bcrypt round too, or the response time says which emails exist.
  const started = Date.now();
  assert.equal(await attempt("nobody@example.test", "wrong"), null);
  assert.ok(Date.now() - started > 50, "unknown email returned without hashing");

  // Over the limit even the right password is refused, so guessing gains nothing.
  assert.equal(await attempt(user.email, "right-password"), "limited");
  // Per address, not per account: someone guessing can't lock the real admin out.
  assert.equal(await attempt(user.email, "right-password", "198.51.100.2"), user);
  console.log("login checks passed");
}
void main();
