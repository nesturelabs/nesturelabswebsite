"use client";

import { useActionState } from "react";
import { Button } from "@nesturelabs/ui";
import { restoreBackup } from "@/lib/actions";

export function RestoreBackupForm() {
  const [state, formAction, pending] = useActionState(restoreBackup, undefined);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input
        type="file"
        name="file"
        accept="application/json,.json"
        required
        className="text-sm text-muted file:mr-3 file:rounded-full file:border file:border-border file:bg-transparent file:px-4 file:py-2 file:text-sm file:text-foreground"
      />
      <label className="flex items-start gap-2 text-sm text-muted">
        <input type="checkbox" name="confirm" className="mt-0.5" />
        <span>
          I understand this overwrites site content, and every project, testimonial, FAQ entry and blog post in the
          backup, with the backed-up version.
        </span>
      </label>
      {state?.error && (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      )}
      {state?.ok && (
        <p role="status" className="text-sm text-[#4ADE80]">
          {state.ok}
        </p>
      )}
      <div>
        <Button type="submit" variant="ghost" disabled={pending}>
          {pending ? "Restoring…" : "Restore backup"}
        </Button>
      </div>
    </form>
  );
}
