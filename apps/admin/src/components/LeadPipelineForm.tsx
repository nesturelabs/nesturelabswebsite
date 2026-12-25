"use client";

import { useActionState } from "react";
import { Button, FieldLabel, Input, Textarea } from "@nesturelabs/ui";
import { saveLead, type LeadState } from "@/lib/actions";
import { LEAD_STATUSES, MAX_NOTES } from "@/lib/pipeline";

const selectClass =
  "w-full rounded-lg border border-border bg-[#121214] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent";

export function LeadPipelineForm({ id, status, notes, followUpOn }: { id: string; status: string; notes: string; followUpOn: string | null }) {
  const [state, action, pending] = useActionState<LeadState, FormData>(saveLead.bind(null, id), undefined);
  const v = state?.values;

  return (
    <form action={action} className="mt-3 flex flex-col gap-3 rounded-xl border border-border p-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <FieldLabel>Status</FieldLabel>
          <select name="status" aria-label="Status" defaultValue={v?.status ?? status} className={selectClass}>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s[0].toUpperCase() + s.slice(1)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <FieldLabel>Follow up on</FieldLabel>
          <Input type="date" name="followUpOn" aria-label="Follow up on" defaultValue={v?.followUpOn ?? followUpOn ?? ""} />
        </div>
      </div>
      <div>
        <FieldLabel>Notes (only admins see these)</FieldLabel>
        <Textarea name="notes" aria-label="Notes" rows={3} maxLength={MAX_NOTES} defaultValue={v?.notes ?? notes} placeholder="Called on Monday, sent the quote…" />
      </div>
      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save"}
        </Button>
        {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
        {state?.ok && <p className="text-sm text-muted">Saved.</p>}
      </div>
    </form>
  );
}
