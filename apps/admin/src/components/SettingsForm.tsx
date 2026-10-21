"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Button, Input, Textarea, FieldLabel, Card } from "@nesturelabs/ui";
import { updateSiteSettings } from "@/lib/actions";
import type { SiteContent } from "@nesturelabs/content";

export function SettingsForm({ initial }: { initial: SiteContent }) {
  const [content, setContent] = useState<SiteContent>(initial);
  const [jsonText, setJsonText] = useState(() => JSON.stringify(initial, null, 2));
  const [jsonError, setJsonError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  function set<K extends keyof SiteContent>(key: K, value: SiteContent[K]) {
    setContent((c) => ({ ...c, [key]: value }));
    setSaved(false);
  }

  function syncJsonFromStructured(next: SiteContent) {
    setJsonText(JSON.stringify(next, null, 2));
  }

  function applyJson() {
    try {
      const parsed = JSON.parse(jsonText);
      setContent(parsed);
      setJsonError(null);
    } catch {
      setJsonError("That isn't valid JSON — fix it before saving.");
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    applyJson();
    const fd = new FormData();
    fd.set("content", jsonText);
    startTransition(async () => {
      await updateSiteSettings(fd);
      setSaved(true);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-3xl flex-col gap-6">
      <Card>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">Hero</h2>
        <div className="flex flex-col gap-4">
          <div>
            <FieldLabel>Headline</FieldLabel>
            <Input
              value={content.hero.headline}
              onChange={(e) => {
                const next = { ...content, hero: { ...content.hero, headline: e.target.value } };
                set("hero", next.hero);
                syncJsonFromStructured(next);
              }}
            />
          </div>
          <div>
            <FieldLabel>Typed words (comma separated)</FieldLabel>
            <Input
              value={content.hero.typedWords.join(", ")}
              onChange={(e) => {
                const words = e.target.value.split(",").map((w) => w.trim()).filter(Boolean);
                const next = { ...content, hero: { ...content.hero, typedWords: words } };
                set("hero", next.hero);
                syncJsonFromStructured(next);
              }}
            />
          </div>
          <div>
            <FieldLabel>Subcopy</FieldLabel>
            <Textarea
              rows={2}
              value={content.hero.subcopy}
              onChange={(e) => {
                const next = { ...content, hero: { ...content.hero, subcopy: e.target.value } };
                set("hero", next.hero);
                syncJsonFromStructured(next);
              }}
            />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted">Company</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <FieldLabel>Email</FieldLabel>
            <Input
              value={content.company.email}
              onChange={(e) => {
                const next = { ...content, company: { ...content.company, email: e.target.value } };
                set("company", next.company);
                syncJsonFromStructured(next);
              }}
            />
          </div>
          <div>
            <FieldLabel>WhatsApp</FieldLabel>
            <Input
              value={content.company.whatsapp}
              onChange={(e) => {
                const next = { ...content, company: { ...content.company, whatsapp: e.target.value } };
                set("company", next.company);
                syncJsonFromStructured(next);
              }}
            />
          </div>
          <div className="col-span-2">
            <FieldLabel>Location</FieldLabel>
            <Input
              value={content.company.location}
              onChange={(e) => {
                const next = { ...content, company: { ...content.company, location: e.target.value } };
                set("company", next.company);
                syncJsonFromStructured(next);
              }}
            />
          </div>
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-muted">
            Advanced — full content JSON
          </h2>
          <button type="button" onClick={applyJson} className="text-xs text-accent hover:text-accent-bright">
            Apply JSON to form above
          </button>
        </div>
        <p className="mb-3 text-xs text-muted">
          Edit services, pillars, why-cards, process steps, tech stack and stats here. This stays in sync with the
          fields above.
        </p>
        <textarea
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
          rows={16}
          className="w-full rounded-lg border border-border bg-[#0A0A0B] p-3 font-mono text-xs text-foreground outline-none focus:border-accent"
        />
        {jsonError && <p className="mt-2 text-xs text-red-400">{jsonError}</p>}
      </Card>

      <div className="flex items-center gap-4">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
        {saved && <span className="text-sm text-accent">Saved — live site will update on next request.</span>}
      </div>
    </form>
  );
}
