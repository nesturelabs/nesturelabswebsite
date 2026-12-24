"use client";

import { useState, type FormEvent } from "react";

const field =
  "min-h-[46px] w-full rounded-xl border border-border bg-[#121214] px-4 text-sm text-foreground placeholder:text-[#52525B] focus:border-accent focus:outline-none";

export function TestimonialForm({ token }: { token: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const res = await fetch("/api/testimonial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, token }),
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
      <p role="status" className="mt-8 rounded-xl border border-border p-5 text-accent">
        Thank you — we&apos;ve received it and will let you know when it&apos;s on the site.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm text-muted">
        Your testimonial
        <textarea name="quote" required minLength={10} maxLength={1000} rows={5} className={`${field} py-3`} />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-sm text-muted">
          Your name
          <input name="clientName" required maxLength={120} autoComplete="name" className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-muted">
          Role (optional)
          <input name="role" maxLength={120} placeholder="Founder" autoComplete="organization-title" className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-muted">
          Company (optional)
          <input name="company" maxLength={120} autoComplete="organization" className={field} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-muted">
          Rating
          <select name="rating" defaultValue="5" className={field}>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {"★".repeat(n)} ({n})
              </option>
            ))}
          </select>
        </label>
      </div>
      <button
        type="submit"
        disabled={status === "sending"}
        className="mt-2 min-h-[48px] rounded-full bg-accent px-6 text-sm font-medium text-white transition-colors hover:bg-accent-bright disabled:opacity-60"
      >
        {status === "sending" ? "Sending…" : "Send testimonial"}
      </button>
      {status === "error" && (
        <p role="alert" className="text-sm text-red-400">
          {error ?? "Something went wrong — try again."}
        </p>
      )}
    </form>
  );
}
