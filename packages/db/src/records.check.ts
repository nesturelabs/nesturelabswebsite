// Self-check for searchFilter. Run: npx tsx packages/db/src/records.check.ts
import assert from "node:assert/strict";
import { searchFilter } from "./records";

assert.equal(searchFilter("ann", ["name", "email"]), "name.ilike.%ann%,email.ilike.%ann%");
assert.equal(searchFilter("  ", ["name"]), null);
assert.equal(searchFilter("", ["name"]), null);
// Filter syntax and wildcards can't leak in from the search box.
assert.equal(searchFilter("a,b", ["name"]), "name.ilike.%a b%");
assert.equal(searchFilter("x),id.neq.(0", ["name"]), "name.ilike.%x  id.neq. 0%");
assert.equal(searchFilter('"%*\\', ["name"]), null);
assert.equal(searchFilter("a".repeat(500), ["name"])!.length, "name.ilike.%%".length + 100);

console.log("search filter checks: ok");
