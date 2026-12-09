"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Button, Textarea, Card } from "@nesturelabs/ui";
import { updateSiteSettings } from "@/lib/actions";
import { ValueEditor } from "@/components/content/ContentFields";
import { SECTIONS } from "@/components/content/contentConfig";
import type { SiteContent } from "@nesturelabs/content";

export function SettingsForm({ initial }: { initial: SiteContent }) {
  const [content, setContent] = useState<SiteContent>(initial);
  const [openSection, setOpenSection] = useState<string | null>(SECTIONS[0]?.key ?? null);
  const [showJson, setShowJson] = useState(false);
  const [jsonText, setJsonText] = useState(() => JSON.stringify(initial, null, 2));
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  function setSection<K extends keyof SiteContent>(key: K, value: SiteContent[K]) {
    setContent((current) => {
      const next = { ...current, [key]: value };
      // The JSON pane is a view of the same state, not a second source of
      // truth — keep it in step so opening it never shows stale content.
      setJsonText(JSON.stringify(next, null, 2));
      return next;
    });
    setSaved(false);
    setError(null);
  }

  function applyJson(): SiteContent | null {
    try {
      const parsed = JSON.parse(jsonText) as SiteContent;
      setContent(parsed);
      setError(null);
      return parsed;
    } catch {
      setError("That isn't valid JSON — fix it before saving.");
      return null;
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    // Whichever pane they were last editing wins; both are kept in sync above.
    const payload = showJson ? applyJson() : content;
    if (!payload) return;

    const fd = new FormData();
    fd.set("content", JSON.stringify(payload));
    startTransition(async () => {
      try {
        await updateSiteSettings(fd);
        setSaved(true);
        setError(null);
      } catch (err) {
        // The action rejects content the public site can't render. Surfacing
        // that beats the old behaviour, where a failed save looked identical
        // to nothing happening.
        setError(err instanceof Error ? err.message : "Could not save. Try again.");
        setSaved(false);
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-3xl flex-col gap-4">
      {SECTIONS.map((section) => {
        const open = openSection === section.key;
        return (
          <Card key={section.key} className="p-0">
            <button
              type="button"
              onClick={() => setOpenSection(open ? null : section.key)}
              className="flex w-full items-center gap-3 px-5 py-4 text-left"
            >
              <span className="text-[#71717A]">{open ? "▾" : "▸"}</span>
              <span className="flex-1">
                <span className="block text-sm font-semibold text-[#F5F5F5]">{section.title}</span>
                {section.description && (
                  <span className="mt-0.5 block text-xs text-[#71717A]">{section.description}</span>
                )}
              </span>
            </button>
            {open && (
              <div className="border-t border-[#26262B] p-5">
                <ValueEditor
                  path={section.key}
                  value={content[section.key]}
                  onChange={(next) => setSection(section.key, next as SiteContent[typeof section.key])}
                />
              </div>
            )}
          </Card>
        );
      })}

      <Card className="p-0">
        <button
          type="button"
          onClick={() => setShowJson((v) => !v)}
          className="flex w-full items-center gap-3 px-5 py-4 text-left"
        >
          <span className="text-[#71717A]">{showJson ? "▾" : "▸"}</span>
          <span className="flex-1">
            <span className="block text-sm font-semibold text-[#F5F5F5]">Raw JSON</span>
            <span className="mt-0.5 block text-xs text-[#71717A]">
              Escape hatch for bulk edits, and for the FAQ fallback copy, which is managed on its own screen.
            </span>
          </span>
        </button>
        {showJson && (
          <div className="border-t border-[#26262B] p-5">
            <Textarea
              rows={18}
              value={jsonText}
              onChange={(e) => {
                setJsonText(e.target.value);
                setSaved(false);
              }}
              onBlur={applyJson}
              className="font-mono text-xs"
            />
          </div>
        )}
      </Card>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save changes"}
        </Button>
        {saved && <span className="text-sm text-[#4ADE80]">Saved.</span>}
        {error && <span className="text-sm text-[#FF6B6B]">{error}</span>}
      </div>
    </form>
  );
}
