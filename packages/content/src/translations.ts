import { slugify } from "./slug";
import type { SiteContent } from "./types";

// Sinhala lives beside the English in Site Content as `translations.si[path] = { en, si }`. A translation
// is used only while `en` still matches the English at that path, so an edited price or a reordered list
// falls back to English instead of showing stale Sinhala.

export type Lang = "en" | "si";
export type TranslatableString = { path: string; text: string };
export type TranslationRow = { path: string; en: string; si: string; status: "missing" | "outdated" | "ok" };

/** Keys that hold identifiers, links, contact details or prices — never words to translate. */
const SKIP_KEYS = new Set(["href", "icon", "url", "auto", "since", "email", "whatsapp", "currency", "min", "max", "multiplier", "index", "slug", "enabled", "short"]);
/** Brand and tech names (the latter pick logos), social links, and the auto-reply, which is only ever sent in English. */
const SKIP_PATHS = /^(translations(\.|$)|leadEmails\.|company\.name$|company\.social\.|techStack\.\d+\.label$)/;

function isCopy(key: string, path: string, text: string): boolean {
  if (SKIP_KEYS.has(key) || SKIP_PATHS.test(path)) return false;
  // Needs at least one letter, and isn't a link.
  return /\p{L}/u.test(text) && !/^(https?:\/\/|\/|#|mailto:|tel:)/.test(text.trim());
}

/** Visits every translatable string as (container, key, path, text). */
function walk(value: unknown, path: string, visit: (box: Record<string, unknown>, key: string, path: string, text: string) => void) {
  if (!value || typeof value !== "object") return;
  const box = value as Record<string, unknown>;
  for (const [key, child] of Object.entries(box)) {
    const at = path ? `${path}.${key}` : key;
    // A list item's own key is its number; the rule that applies is the list's.
    const name = Array.isArray(value) ? (path.split(".").pop() ?? "") : key;
    if (typeof child === "string") {
      if (isCopy(name, at, child)) visit(box, key, at, child);
    } else if (at !== "translations") walk(child, at, visit);
  }
}

export function translatableStrings(content: SiteContent): TranslatableString[] {
  const found: TranslatableString[] = [];
  walk(content, "", (_box, _key, path, text) => found.push({ path, text }));
  return found;
}

/** The content as the given language should see it. English is returned as it is. */
export function localize(content: SiteContent, lang: Lang): SiteContent {
  if (lang === "en") return content;
  const copy = structuredClone(content);
  // Service URLs are built from the title, so note the English one before the title changes.
  for (const s of copy.services) s.slug = slugify(s.title);
  walk(copy, "", (box, key, path, text) => {
    const t = content.translations.si[path];
    if (t && t.en === text && t.si.trim()) box[key] = t.si;
  });
  return copy;
}

/** A service's URL slug: always from the English title. */
export const serviceSlug = (s: { title: string; slug?: string }): string => s.slug ?? slugify(s.title);

export function hasSinhala(content: SiteContent): boolean {
  return Object.keys(content.translations.si).length > 0;
}

export function translationRows(content: SiteContent): TranslationRow[] {
  return translatableStrings(content).map(({ path, text }) => {
    const t = content.translations.si[path];
    return { path, en: text, si: t?.si ?? "", status: !t ? "missing" : t.en === text ? "ok" : "outdated" };
  });
}

/** Stored translations with the editor's changes applied. Paths that no longer exist are dropped. */
export function mergeTranslations(content: SiteContent, edits: { path: string; en: string; si: string }[]): SiteContent["translations"] {
  const known = new Set(translatableStrings(content).map((s) => s.path));
  const si = Object.fromEntries(Object.entries(content.translations.si).filter(([path]) => known.has(path)));
  for (const edit of edits) {
    if (!known.has(edit.path)) continue;
    const text = edit.si.trim();
    if (text) si[edit.path] = { en: edit.en, si: text };
    else delete si[edit.path];
  }
  return { si };
}
