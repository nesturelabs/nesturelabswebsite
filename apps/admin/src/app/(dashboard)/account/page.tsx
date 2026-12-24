"use client";

import { useActionState } from "react";
import { Button, Card, Input, FieldLabel } from "@nesturelabs/ui";
import { changePassword } from "@/lib/actions";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";

export default function AccountPage() {
  const [state, formAction, pending] = useActionState(changePassword, undefined);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Account</h1>
      <Card className="max-w-md">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">Change password</h2>
        <form action={formAction} className="flex flex-col gap-4">
          <div>
            <FieldLabel>Current password</FieldLabel>
            <Input type="password" name="current" required autoComplete="current-password" />
          </div>
          <div>
            <FieldLabel>New password</FieldLabel>
            <Input type="password" name="next" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" />
            <p className="mt-1.5 text-xs text-[#71717A]">At least {MIN_PASSWORD_LENGTH} characters.</p>
          </div>
          <div>
            <FieldLabel>Confirm new password</FieldLabel>
            <Input type="password" name="confirm" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" />
          </div>
          {state?.error && (
            <p role="alert" className="text-sm text-red-400">
              {state.error}
            </p>
          )}
          {state?.ok && (
            <p role="status" className="text-sm text-[#4ADE80]">
              Password updated. Use it next time you sign in.
            </p>
          )}
          <div>
            <Button type="submit" disabled={pending}>
              {pending ? "Updating…" : "Update password"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
