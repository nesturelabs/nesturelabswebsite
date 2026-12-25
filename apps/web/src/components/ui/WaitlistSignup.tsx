"use client";

import { useState, type FormEvent } from "react";
import type { SiteContent } from "@nesturelabs/content";

/** "Notify me" for one app that isn't out yet; posts to /api/waitlist. */
export function WaitlistSignup({ app, appTitle, text }: { app: string; appTitle: string; text: SiteContent["appsPage"] }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const email = new FormData(e.currentTarget).get("email");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, app }),
      });
      if (res.ok) return setStatus("done");
      setError(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? null);
    } catch {
      setError(null);
    }
    setStatus("error");
  }

  if (status === "done") {
    return (
      <p role="status" className="text-sm text-accent">
        {text.waitlistSuccess}
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-2">
      <p className="text-[13.5px] leading-relaxed text-muted">{text.waitlistText}</p>
      <form onSubmit={onSubmit} className="flex w-full flex-col gap-2 sm:flex-row">
        <label htmlFor={`waitlist-${app}`} className="sr-only">
          Email address for {appTitle}
        </label>
        <input
          id={`waitlist-${app}`}
          required
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@company.com"
          className="min-h-[44px] flex-1 rounded-full border border-border bg-[#121214] px-4 text-sm text-foreground placeholder:text-[#52525B] focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          disabled={status === "sending"}
          className="min-h-[44px] rounded-full bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-bright disabled:opacity-60"
        >
          {status === "sending" ? "…" : text.waitlistButton}
        </button>
      </form>
      {status === "error" && (
        <p role="alert" className="text-xs text-red-400">
          {error ?? "Something went wrong — try again."}
        </p>
      )}
    </div>
  );
}
