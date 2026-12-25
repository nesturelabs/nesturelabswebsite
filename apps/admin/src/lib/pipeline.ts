/** Lead pipeline (CRM-lite) on contact messages. The DB checks in *_lead_pipeline.sql mirror these limits. */

export const LEAD_STATUSES = ["new", "contacted", "quoted", "won", "lost"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];
export const MAX_NOTES = 5000;

export type LeadUpdate = { status: LeadStatus; notes: string; followUpOn: string | null };

const isStatus = (s: string): s is LeadStatus => (LEAD_STATUSES as readonly string[]).includes(s);

/** A real calendar date as YYYY-MM-DD (rejects 2027-02-30). */
function isDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

export function parseLeadUpdate(input: {
  status: unknown;
  notes: unknown;
  followUpOn: unknown;
}): { ok: true; value: LeadUpdate } | { ok: false; error: string } {
  const status = typeof input.status === "string" ? input.status : "";
  const notes = typeof input.notes === "string" ? input.notes.trim() : "";
  const date = typeof input.followUpOn === "string" ? input.followUpOn.trim() : "";
  if (!isStatus(status)) return { ok: false, error: "Pick a status." };
  if (notes.length > MAX_NOTES) return { ok: false, error: `Notes can be at most ${MAX_NOTES} characters.` };
  if (date && !isDate(date)) return { ok: false, error: "The follow-up date isn't a valid date." };
  return { ok: true, value: { status, notes, followUpOn: date || null } };
}

/** A reminder on or before `today` (YYYY-MM-DD) on a lead that's still open. */
export function isFollowUpDue(lead: { status: string; followUpOn: string | null }, today: string): boolean {
  return !!lead.followUpOn && lead.followUpOn <= today && lead.status !== "won" && lead.status !== "lost";
}
