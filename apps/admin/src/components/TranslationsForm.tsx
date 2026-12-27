"use client";

import { useEffect, useState } from "react";
import { Button, Card, Textarea } from "@nesturelabs/ui";
import type { TranslationRow } from "@nesturelabs/content";
import { saveTranslations, translateBatch } from "@/lib/actions";
import { batches } from "@/lib/translate";

const BADGE = { missing: "text-[#FF6B6B]", outdated: "text-[#FBBF24]", ok: "text-[#4ADE80]" } as const;

export function TranslationsForm({ rows }: { rows: TranslationRow[] }) {
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(rows.map((r) => [r.path, r.si])));
  // Lines changed here (typed, filled by AI, or confirmed): only these are saved.
  const [touched, setTouched] = useState<ReadonlySet<string>>(new Set());
  const [showAll, setShowAll] = useState(() => rows.every((r) => r.status === "ok"));
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ text: string; bad?: boolean } | null>(null);

  const todo = rows.filter((r) => r.status !== "ok");
  const visible = showAll ? rows : todo;

  // Unsaved drafts cost an AI run to make again.
  useEffect(() => {
    if (!touched.size) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [touched]);

  function set(path: string, text: string) {
    setValues((v) => ({ ...v, [path]: text }));
    setTouched((t) => new Set(t).add(path));
    setMessage(null);
  }

  async function translateAll() {
    const groups = batches(todo.filter((r) => !touched.has(r.path)).map((r) => ({ path: r.path, en: r.en })));
    if (!groups.length) return setMessage({ text: "Nothing left to translate." });
    let done = 0;
    setMessage(null);
    try {
      for (const [i, group] of groups.entries()) {
        setBusy(`Translating ${i + 1} of ${groups.length}…`);
        const result = await translateBatch(group);
        if (!result.ok) return setMessage({ text: result.error, bad: true });
        result.translations.forEach((t) => set(t.path, t.si));
        done += result.translations.length;
      }
      setMessage({ text: `Filled in ${done} lines. Read them through, then save.` });
    } catch {
      setMessage({ text: "Translating stopped. What is filled in is still here.", bad: true });
    } finally {
      setBusy(null);
    }
  }

  async function save() {
    setBusy("Saving…");
    try {
      const { error } = await saveTranslations(rows.filter((r) => touched.has(r.path)).map((r) => ({ path: r.path, en: r.en, si: values[r.path] })));
      if (error) return setMessage({ text: error, bad: true });
      setTouched(new Set());
      setMessage({ text: "Saved. The site shows it within a minute." });
    } catch {
      setMessage({ text: "Could not save. Your text is still here; try again.", bad: true });
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex max-w-4xl flex-col gap-4">
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b border-border bg-[#0A0A0B] py-3">
        <Button type="button" onClick={translateAll} disabled={!!busy || !todo.length}>
          Translate with AI
        </Button>
        <Button type="button" onClick={save} disabled={!!busy || !touched.size}>
          Save{touched.size ? ` (${touched.size})` : ""}
        </Button>
        <button type="button" onClick={() => setShowAll((v) => !v)} className="text-sm text-muted hover:text-foreground">
          {showAll ? `Show only to do (${todo.length})` : `Show all (${rows.length})`}
        </button>
        <span role="status" className={`text-sm ${message?.bad ? "text-[#FF6B6B]" : "text-muted"}`}>
          {busy ?? message?.text}
        </span>
      </div>

      {visible.length === 0 && <p className="text-sm text-muted">Everything is translated.</p>}
      {visible.map((r) => (
        <Card key={r.path} className="flex flex-col gap-2 p-4">
          <div className="flex justify-between gap-3 text-xs">
            <span className="font-mono text-muted">{r.path}</span>
            <span className={BADGE[r.status]}>{r.status}</span>
          </div>
          <p lang="en" className="whitespace-pre-wrap text-sm">
            {r.en}
          </p>
          <Textarea
            lang="si"
            aria-label={`Sinhala for ${r.path}`}
            rows={Math.min(6, Math.ceil(r.en.length / 70) || 1)}
            value={values[r.path] ?? ""}
            onChange={(e) => set(r.path, e.target.value)}
          />
          {r.status === "outdated" && !touched.has(r.path) && (
            <button type="button" onClick={() => set(r.path, values[r.path])} className="self-start text-xs text-accent">
              The Sinhala is still right
            </button>
          )}
        </Card>
      ))}
    </div>
  );
}
