"use client";

import { useState } from "react";
import { LocalLink as Link } from "@/components/ui/LocalLink";
import type { FormEvent } from "react";

type Status = "idle" | "submitting" | "success" | "error";

export function ContactForm({
  primaryLabel,
  secondaryLabel,
  booking,
}: {
  primaryLabel: string;
  secondaryLabel: string;
  /** With a booking link set, the primary button books a call and the form sits behind a text link. */
  booking?: { url: string; writeInstead: string };
}) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [errorText, setErrorText] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          email: form.get("email"),
          message: form.get("message"),
        }),
      });
      if (!res.ok) {
        // The API explains itself (e.g. a rate limit), and "try again" would be the wrong advice there.
        const body: { error?: string } | null = await res.json().catch(() => null);
        setErrorText(body?.error ?? null);
        setStatus("error");
        return;
      }
      setStatus("success");
    } catch {
      setErrorText(null);
      setStatus("error");
    }
  }

  if (!open) {
    const primaryClass =
      "flex min-h-[52px] items-center gap-2.5 rounded-full bg-accent px-7 text-[14.5px] font-medium text-white shadow-[0_0_34px_rgba(229,9,20,0.5)] transition-all hover:-translate-y-0.5 hover:bg-accent-bright";
    return (
      <div className="mt-1 flex flex-wrap justify-center gap-3">
        {booking?.url ? (
          <Link href="/book" className={primaryClass}>
            {primaryLabel} →
          </Link>
        ) : (
          <button type="button" onClick={() => setOpen(true)} className={primaryClass}>
            {primaryLabel} →
          </button>
        )}
        <Link
          href="/portfolio"
          className="flex min-h-[52px] items-center gap-2.5 rounded-full border border-border bg-[#141417]/[.88] px-6 text-[14.5px] font-medium transition-all hover:-translate-y-0.5 hover:border-accent"
        >
          {secondaryLabel}
        </Link>
        {booking?.url && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="w-full text-[13.5px] text-muted underline-offset-4 hover:text-foreground hover:underline"
          >
            {booking.writeInstead}
          </button>
        )}
      </div>
    );
  }

  if (status === "success") {
    return (
      <p className="mt-1 text-sm text-accent">Thanks — we will get back to you within one business day.</p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-1 flex w-full max-w-[460px] flex-col gap-3">
      <input
        required
        name="name"
        placeholder="Your name"
        className="min-h-[46px] rounded-full border border-border bg-[#121214] px-4 text-sm text-foreground placeholder:text-[#52525B] focus:border-accent focus:outline-none"
      />
      <input
        required
        type="email"
        name="email"
        placeholder="you@company.com"
        className="min-h-[46px] rounded-full border border-border bg-[#121214] px-4 text-sm text-foreground placeholder:text-[#52525B] focus:border-accent focus:outline-none"
      />
      <textarea
        required
        name="message"
        rows={3}
        placeholder="Tell us what you're building"
        className="rounded-2xl border border-border bg-[#121214] px-4 py-3 text-sm text-foreground placeholder:text-[#52525B] focus:border-accent focus:outline-none"
      />
      <button
        type="submit"
        disabled={status === "submitting"}
        className="flex min-h-[46px] items-center justify-center rounded-full bg-accent px-6 text-sm font-medium text-white shadow-[0_0_24px_rgba(229,9,20,0.45)] transition-colors hover:bg-accent-bright disabled:opacity-60"
      >
        {status === "submitting" ? "Sending…" : "Send message"}
      </button>
      {status === "error" && (
        <p role="alert" className="text-xs text-red-400">
          {errorText ?? "Something went wrong — try again."}
        </p>
      )}
    </form>
  );
}
