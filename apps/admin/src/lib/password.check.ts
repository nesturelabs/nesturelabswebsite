// Self-check for checkNewPassword. Run: npx tsx apps/admin/src/lib/password.check.ts
import assert from "node:assert/strict";
import { checkNewPassword, checkPassword, MIN_PASSWORD_LENGTH } from "./password";

const strong = "a".repeat(MIN_PASSWORD_LENGTH);

assert.match(checkNewPassword("", strong, strong) ?? "", /current password/);
assert.match(checkNewPassword("old-password", "short", "short") ?? "", /at least/);
assert.match(checkNewPassword("old-password", strong, `${strong}x`) ?? "", /don't match/);
assert.match(checkNewPassword(strong, strong, strong) ?? "", /different/);
assert.equal(checkNewPassword("old-password", strong, strong), null);
assert.equal(checkNewPassword("old-password", "a".repeat(MIN_PASSWORD_LENGTH - 1), "a".repeat(MIN_PASSWORD_LENGTH - 1)) !== null, true);

// New accounts: same length and confirmation rules, no current password.
assert.equal(checkPassword(strong, strong), null);
assert.match(checkPassword("short", "short") ?? "", /at least/);
assert.match(checkPassword(strong, strong + "x") ?? "", /match/);

console.log("password checks: ok");
