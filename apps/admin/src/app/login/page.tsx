"use client";

import { useActionState } from "react";
import { loginAction } from "./actions";
import { Button, Input, FieldLabel } from "@nesturelabs/ui";

export default function LoginPage() {
  const [error, formAction, pending] = useActionState(loginAction, undefined);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <form action={formAction} className="w-full max-w-sm rounded-2xl border border-border bg-[#121214] p-8">
        <div className="mb-1 font-mono text-[10px] tracking-[0.22em] text-accent">NESTURE LABS</div>
        <h1 className="mb-6 text-xl font-semibold">Admin sign in</h1>
        <div className="mb-4">
          <FieldLabel>Email</FieldLabel>
          <Input type="email" name="email" required autoComplete="email" placeholder="admin@nesturelabs.com" />
        </div>
        <div className="mb-6">
          <FieldLabel>Password</FieldLabel>
          <Input type="password" name="password" required autoComplete="current-password" placeholder="••••••••" />
        </div>
        {error && <p className="mb-4 text-sm text-red-400">{error}</p>}
        <Button type="submit" disabled={pending} className="w-full">
          {pending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
    </main>
  );
}
