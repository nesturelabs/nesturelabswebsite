// Run: npx tsx apps/admin/src/lib/pipeline.check.ts
import assert from "node:assert/strict";
import { isFollowUpDue, LEAD_STATUSES, MAX_NOTES, parseLeadUpdate } from "./pipeline";

assert.deepEqual([...LEAD_STATUSES], ["new", "contacted", "quoted", "won", "lost"]);

// A whole, valid update.
assert.deepEqual(parseLeadUpdate({ status: "quoted", notes: "  Sent LKR 450k quote  ", followUpOn: "2027-01-05" }), {
  ok: true,
  value: { status: "quoted", notes: "Sent LKR 450k quote", followUpOn: "2027-01-05" },
});
// Empty date = no reminder.
assert.deepEqual(parseLeadUpdate({ status: "new", notes: "", followUpOn: "" }), { ok: true, value: { status: "new", notes: "", followUpOn: null } });
assert.equal(parseLeadUpdate({ status: "new", notes: null, followUpOn: null }).ok, true, "missing fields read as empty");

// Anything else is refused, not stored.
assert.equal(parseLeadUpdate({ status: "paid", notes: "", followUpOn: "" }).ok, false, "unknown status");
assert.equal(parseLeadUpdate({ status: "", notes: "", followUpOn: "" }).ok, false, "blank status");
assert.equal(parseLeadUpdate({ status: "new", notes: "x".repeat(MAX_NOTES + 1), followUpOn: "" }).ok, false, "notes too long");
assert.equal(parseLeadUpdate({ status: "new", notes: "x".repeat(MAX_NOTES), followUpOn: "" }).ok, true, "notes at the limit");
for (const bad of ["2027-02-30", "2027-13-01", "05/01/2027", "2027-1-5", "tomorrow", "2027-01-05T00:00"]) {
  assert.equal(parseLeadUpdate({ status: "new", notes: "", followUpOn: bad }).ok, false, `bad date ${bad}`);
}

// Due = a reminder on or before today, on a lead that's still open.
const today = "2027-01-05";
assert.equal(isFollowUpDue({ status: "contacted", followUpOn: "2027-01-05" }, today), true, "due today");
assert.equal(isFollowUpDue({ status: "quoted", followUpOn: "2027-01-01" }, today), true, "overdue");
assert.equal(isFollowUpDue({ status: "quoted", followUpOn: "2027-01-06" }, today), false, "not yet");
assert.equal(isFollowUpDue({ status: "won", followUpOn: "2027-01-01" }, today), false, "won is closed");
assert.equal(isFollowUpDue({ status: "lost", followUpOn: "2027-01-01" }, today), false, "lost is closed");
assert.equal(isFollowUpDue({ status: "new", followUpOn: null }, today), false, "no reminder");

console.log("pipeline checks passed");
