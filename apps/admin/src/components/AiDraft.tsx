"use client";

import { useRef, useState, useTransition } from "react";
import { Button, FieldLabel, Input, Textarea } from "@nesturelabs/ui";
import { draftWithAi } from "@/lib/actions";
import type { DraftKind } from "@/lib/aiDraft";

type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;

/**
 * "Draft with AI" inside the blog or project form. It fills the form's own fields (and unticks "published"
 * on a post) so the editor reviews everything before saving; nothing is stored by this button.
 * Its inputs have no name, so they never post with the form.
 */
export function AiDraft({ kind }: { kind: DraftKind }) {
  const box = useRef<HTMLDivElement>(null);
  const [topic, setTopic] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  function run() {
    const form = box.current?.closest("form");
    if (!form) return;
    const field = (name: string) => form.elements.namedItem(name) as Field | null;
    const input: Record<string, string> =
      kind === "blog"
        ? { topic, notes }
        : { title: field("title")?.value ?? "", summary: field("summary")?.value ?? "", stack: field("stack")?.value ?? "", result: field("result")?.value ?? "", notes };
    setError(null);
    setDone(false);
    start(async () => {
      const res = await draftWithAi(kind, input);
      if ("error" in res) return setError(res.error);
      const names = Object.keys(res.fields);
      const filled = names.filter((n) => field(n)?.value.trim());
      if (filled.length && !window.confirm(`Replace what's already in ${filled.join(", ")} with the AI draft?`)) return;
      for (const n of names) {
        const el = field(n);
        if (el) el.value = res.fields[n];
      }
      const published = field("published");
      if (kind === "blog" && published instanceof HTMLInputElement) published.checked = false;
      setDone(true);
    });
  }

  return (
    <div ref={box} className="flex flex-col gap-3 rounded-xl border border-[#E50914]/40 bg-[#E50914]/5 p-4">
      <div className="text-sm font-medium">Draft with AI</div>
      {kind === "blog" && (
        <div>
          <FieldLabel>Topic</FieldLabel>
          <Input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            // Enter here would submit (and save) the surrounding post form.
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                run();
              }
            }} maxLength={500} placeholder="How we choose between Flutter and React Native" aria-label="Topic" />
        </div>
      )}
      <div>
        <FieldLabel>Notes for the writer (optional)</FieldLabel>
        <Textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          maxLength={2000}
          placeholder={kind === "blog" ? "Points to cover, a project to mention…" : "What made this project hard, what the client cared about…"}
          aria-label="Notes for the writer"
        />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="ghost" onClick={run} disabled={pending}>
          {pending ? "Writing… (up to a minute)" : kind === "blog" ? "Write a draft" : "Draft the case study"}
        </Button>
        {error && (
          <p role="alert" className="text-sm text-red-400">
            {error}
          </p>
        )}
        {done && (
          <p role="status" className="text-sm text-muted">
            {kind === "blog" ? "Draft added below, set to unpublished." : "Draft added to the case study."} Check every fact and fill the [placeholders] before saving.
          </p>
        )}
      </div>
      <p className="text-xs text-muted">
        {kind === "blog" ? "Claude writes from your topic and notes." : "Claude writes from the title, summary, stack and result in this form."} It won&apos;t
        invent numbers or client names; it leaves [placeholders] for you instead.
      </p>
    </div>
  );
}
