// Run: npx tsx apps/admin/src/lib/session.check.ts
import assert from "node:assert/strict";
import { passwordVersion, stillValid } from "./session";

async function main() {
  const find = (passwordHash: string | null) => async () => (passwordHash === null ? null : { passwordHash });
  const token = { email: "a@example.test", pv: passwordVersion("hash-1") };

  assert.equal(await stillValid(token, find("hash-1")), true);
  assert.equal(await stillValid(token, find(null)), false, "removed admin");
  assert.equal(await stillValid(token, find("hash-2")), false, "password changed");
  assert.equal(await stillValid({ email: token.email }, find("hash-1")), false, "token from before this check");
  assert.equal(await stillValid({ pv: token.pv }, find("hash-1")), false, "no email");
  const down = async (): Promise<null> => {
    throw new Error("database down");
  };
  assert.equal(await stillValid(token, down), true, "a database blip must not sign everyone out");
  assert.ok(!passwordVersion("hash-1").includes("hash-1"), "the token must not carry the hash");
  console.log("session checks passed");
}
void main();
