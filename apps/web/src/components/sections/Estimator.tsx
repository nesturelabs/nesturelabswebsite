"use client";

import { useMemo, useState, type FormEvent } from "react";
import type { SiteContent } from "@nesturelabs/content";
import { estimateRange, formatMoney, parsePrice } from "@/lib/estimate";

const field =
  "min-h-[46px] w-full rounded-xl border border-border bg-[#121214] px-4 text-sm text-foreground placeholder:text-[#52525B] focus:border-accent focus:outline-none";
const chip = (on: boolean) =>
  `rounded-xl border px-4 py-3 text-left text-sm transition-colors ${on ? "border-accent bg-accent/10 text-foreground" : "border-border text-muted hover:text-foreground"}`;

export function Estimator({ config }: { config: SiteContent["estimator"] }) {
  // Only priced options are offered; indices stay those of the full lists, which is what the server checks.
  const types = config.projectTypes.map((t, i) => ({ ...t, i })).filter((t) => parsePrice(t.min) !== null);
  const features = config.features.map((f, i) => ({ ...f, i })).filter((f) => parsePrice(f.min) !== null);
  const [type, setType] = useState(types[0]?.i ?? 0);
  const [picked, setPicked] = useState<number[]>([]);
  const [timeline, setTimeline] = useState(0);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const choice = useMemo(() => ({ type, features: picked, timeline }), [type, picked, timeline]);
  const range = estimateRange(choice, config);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("sending");
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.get("name"), email: form.get("email"), notes: form.get("notes"), choice }),
      });
      if (res.ok) return setStatus("done");
      setError(((await res.json().catch(() => null)) as { error?: string } | null)?.error ?? null);
    } catch {
      setError(null);
    }
    setStatus("error");
  }

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
      <div className="flex flex-col gap-8">
        <fieldset>
          <legend className="mb-3 font-heading text-[17px] font-semibold">{config.typeLabel}</legend>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {types.map((t) => (
              <button key={t.i} type="button" aria-pressed={type === t.i} onClick={() => setType(t.i)} className={chip(type === t.i)}>
                {t.name}
              </button>
            ))}
          </div>
        </fieldset>

        {features.length > 0 && (
          <fieldset>
            <legend className="mb-3 font-heading text-[17px] font-semibold">{config.featuresLabel}</legend>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {features.map((f) => {
                const on = picked.includes(f.i);
                return (
                  <button
                    key={f.i}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setPicked((p) => (on ? p.filter((x) => x !== f.i) : [...p, f.i]))}
                    className={chip(on)}
                  >
                    {on ? "✓ " : "+ "}
                    {f.name}
                  </button>
                );
              })}
            </div>
          </fieldset>
        )}

        {config.timelines.length > 1 && (
          <fieldset>
            <legend className="mb-3 font-heading text-[17px] font-semibold">{config.timelineLabel}</legend>
            <div className="flex flex-wrap gap-2.5">
              {config.timelines.map((t, i) => (
                <button key={i} type="button" aria-pressed={timeline === i} onClick={() => setTimeline(i)} className={chip(timeline === i)}>
                  {t.name}
                </button>
              ))}
            </div>
          </fieldset>
        )}
      </div>

      <aside className="h-fit rounded-[18px] border border-border bg-[#0E0E10] p-6 lg:sticky lg:top-28">
        <div className="font-mono text-[10.5px] tracking-[0.18em] text-muted">{config.resultLabel.toUpperCase()}</div>
        <div aria-live="polite" className="mt-3 font-heading text-[28px] font-bold leading-tight tracking-[-0.02em] text-foreground">
          {range ? `${formatMoney(range.min, config.currency)} – ${formatMoney(range.max, config.currency)}` : "—"}
        </div>
        <p className="mt-3 text-[13px] leading-relaxed text-muted">{config.disclaimer}</p>

        {status === "done" ? (
          <p role="status" className="mt-6 text-sm text-accent">
            {config.successText}
          </p>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3">
            <input required name="name" placeholder="Your name" autoComplete="name" maxLength={200} className={field} />
            <input required type="email" name="email" placeholder="you@company.com" autoComplete="email" maxLength={320} className={field} />
            <textarea name="notes" rows={3} maxLength={2000} placeholder="Anything else we should know?" className={`${field} py-3`} />
            <button
              type="submit"
              disabled={status === "sending" || !range}
              className="min-h-[48px] rounded-full bg-accent px-6 text-sm font-medium text-white shadow-[0_0_24px_rgba(229,9,20,0.45)] transition-colors hover:bg-accent-bright disabled:opacity-60"
            >
              {status === "sending" ? "Sending…" : config.ctaButton}
            </button>
            {status === "error" && (
              <p role="alert" className="text-xs text-red-400">
                {error ?? "Something went wrong — try again."}
              </p>
            )}
          </form>
        )}
      </aside>
    </div>
  );
}
