"use client";

import { useState, type FormEvent } from "react";
import type { SiteContent } from "@nesturelabs/content";

export function NewsletterSignup({ text, source }: { text: SiteContent["newsletter"]; source: "footer" | "blog" }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const email = new FormData(e.currentTarget).get("email");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source }),
      });
      if (res.ok) return setStatus("done");
      setError(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? null);
    } catch {
      setError(null);
    }
    setStatus("error");
  }

  return (
    <div className="flex flex-col gap-3">
      <h3 className="font-heading text-[17px] font-semibold tracking-[-0.02em] text-foreground">{text.title}</h3>
      <p className="max-w-[46ch] text-[13.5px] leading-relaxed text-muted">{text.text}</p>
      {status === "done" ? (
        <p role="status" className="text-sm text-accent">
          {text.success}
        </p>
      ) : (
        <form onSubmit={onSubmit} className="flex w-full max-w-[420px] flex-col gap-2 sm:flex-row">
          <label htmlFor={`newsletter-${source}`} className="sr-only">
            Email address
          </label>
          <input
            id={`newsletter-${source}`}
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
            {status === "sending" ? "…" : text.button}
          </button>
        </form>
      )}
      {status === "error" && (
        <p role="alert" className="text-xs text-red-400">
          {error ?? "Something went wrong — try again."}
        </p>
      )}
    </div>
  );
}
