"use client";

import { useActionState } from "react";
import { Button, Card, Input, FieldLabel } from "@nesturelabs/ui";
import { addAdminUser, removeAdminUser } from "@/lib/actions";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import type { AdminListing } from "@nesturelabs/db/admin";

export function AdminUsersPanel({ admins, currentEmail }: { admins: AdminListing[]; currentEmail: string }) {
  const [added, addAction, adding] = useActionState(addAdminUser, undefined);
  const [removed, removeAction, removing] = useActionState(removeAdminUser, undefined);
  const lastOne = admins.length <= 1;

  return (
    <Card className="max-w-2xl">
      <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">Admin logins</h2>

      <ul className="mb-2 flex flex-col divide-y divide-border">
        {admins.map((a) => {
          const isYou = a.email === currentEmail;
          return (
            <li key={a.id} className="flex items-center justify-between gap-4 py-2.5">
              <div className="min-w-0">
                <div className="truncate text-sm">
                  {a.name} {isYou && <span className="text-xs text-muted">(you)</span>}
                </div>
                <div className="truncate text-xs text-muted">
                  {a.email} · added {a.createdAt.toISOString().slice(0, 10)}
                </div>
              </div>
              {!isYou && !lastOne && (
                <form action={removeAction}>
                  <input type="hidden" name="id" value={a.id} />
                  <button type="submit" disabled={removing} className="text-sm text-muted hover:text-red-400 disabled:opacity-50">
                    Remove
                  </button>
                </form>
              )}
            </li>
          );
        })}
      </ul>
      {removed?.error && <p role="alert" className="mb-2 text-sm text-red-400">{removed.error}</p>}
      {removed?.ok && <p role="status" className="mb-2 text-sm text-[#4ADE80]">{removed.ok}</p>}

      <h3 className="mb-3 mt-4 text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">Add an admin</h3>
      <form action={addAction} className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <FieldLabel>Name</FieldLabel>
            <Input name="name" required autoComplete="off" />
          </div>
          <div>
            <FieldLabel>Email</FieldLabel>
            <Input name="email" type="email" required autoComplete="off" />
          </div>
          <div>
            <FieldLabel>Password</FieldLabel>
            <Input name="password" type="password" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" />
          </div>
          <div>
            <FieldLabel>Confirm password</FieldLabel>
            <Input name="confirm" type="password" required minLength={MIN_PASSWORD_LENGTH} autoComplete="new-password" />
          </div>
        </div>
        <p className="text-xs text-[#71717A]">
          At least {MIN_PASSWORD_LENGTH} characters. They can change it from this page after signing in.
        </p>
        {added?.error && <p role="alert" className="text-sm text-red-400">{added.error}</p>}
        {added?.ok && <p role="status" className="text-sm text-[#4ADE80]">{added.ok}</p>}
        <div>
          <Button type="submit" variant="ghost" disabled={adding}>
            {adding ? "Adding…" : "Add admin"}
          </Button>
        </div>
      </form>
    </Card>
  );
}
