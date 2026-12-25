// Run: npx tsx apps/admin/src/app/api/office/route.check.ts
// The office endpoint's only gate is OFFICE_TOKEN (the middleware skips it). Every way of not holding the
// token must get 401 before the database is touched.
import assert from "node:assert/strict";
import { GET } from "./route";

const url = "http://localhost/admin/api/office";
const call = (headers: Record<string, string> = {}) => GET(new Request(url, { headers }));

async function main() {
  // Unset env: off, not open — even a request that sends a token is refused.
  delete process.env.OFFICE_TOKEN;
  assert.equal((await call({ authorization: "Bearer anything" })).status, 401, "unset token: off");
  process.env.OFFICE_TOKEN = "   ";
  assert.equal((await call({ authorization: "Bearer    " })).status, 401, "blank token: off");

  process.env.OFFICE_TOKEN = "s3cret-office-token";
  assert.equal((await call()).status, 401, "missing header");
  assert.equal((await call({ authorization: "Bearer wrong-token" })).status, 401, "wrong token");
  assert.equal((await call({ authorization: "Bearer s3cret-office-toke" })).status, 401, "one character short");
  assert.equal((await call({ authorization: "Bearer s3cret-office-token-and-more" })).status, 401, "longer token");
  assert.equal((await call({ authorization: "Bearer " })).status, 401, "empty bearer");
  const body = await (await call({ authorization: "Bearer wrong-token" })).json();
  assert.deepEqual(body, { error: "Not authorised." }, "401 says nothing more");

  console.log("office route auth checks passed");
}
main().catch((err) => {
  console.error(err);
  process.exit(1);
});
