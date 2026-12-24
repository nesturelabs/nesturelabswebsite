"use client";

import { useActionState, useState } from "react";
import { Button, Input, FieldLabel } from "@nesturelabs/ui";
import { createTestimonialInvite, type InviteState } from "@/lib/actions";

export function InviteClientForm() {
  const [state, action, pending] = useActionState<InviteState, FormData>(createTestimonialInvite, undefined);
  const [copied, setCopied] = useState(false);

  return (
    <div className="flex flex-col gap-3">
      <form action={action} className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <FieldLabel>Who is it for?</FieldLabel>
          <Input name="clientLabel" required maxLength={120} placeholder="Verdania — Kasun" />
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Creating…" : "Create invite link"}
        </Button>
      </form>
      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      {state?.link && (
        <div className="rounded-xl border border-[#E50914]/40 bg-[#E50914]/5 p-4">
          <p className="text-xs text-muted">
            Send this link to the client. It works once, expires in 30 days, and is shown only now — copy it before leaving the page.
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <code className="min-w-0 flex-1 break-all text-sm">{state.link}</code>
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigator.clipboard.writeText(state.link!).then(() => setCopied(true))}
            >
              {copied ? "Copied" : "Copy"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
