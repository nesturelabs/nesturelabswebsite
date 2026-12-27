/** The pure half of "Translate with AI": what is sent to the model, and what is accepted back. */

export type ToTranslate = { path: string; en: string };
export type Translated = ToTranslate & { si: string };

// Small enough that one reply fits comfortably and one failure loses little.
const MAX_ITEMS = 40;
const MAX_CHARS = 3000;

export function batches<T extends ToTranslate>(items: T[]): T[][] {
  const out: T[][] = [];
  let chars = 0;
  for (const item of items) {
    const current = out[out.length - 1];
    if (!current || current.length >= MAX_ITEMS || chars + item.en.length > MAX_CHARS) {
      out.push([item]);
      chars = item.en.length;
    } else {
      current.push(item);
      chars += item.en.length;
    }
  }
  return out;
}

/** The strings as numbered JSON inside a tag; "<" is escaped so no string can close it. */
export function translationPrompt(items: ToTranslate[]): string {
  const json = JSON.stringify(items.map((item, id) => ({ id, where: item.path, en: item.en }))).replace(/</g, "\\u003c");
  return `Translate the "en" of each entry into Sinhala.\n<strings>\n${json}\n</strings>`;
}

const placeholders = (text: string): string[] => text.match(/\{[a-zA-Z]+\}/g) ?? [];

export function acceptTranslations(items: ToTranslate[], output: { id: number; si: string }[]): Translated[] {
  const done = new Map<number, Translated>();
  for (const { id, si } of output) {
    const item = items[id];
    const text = si.trim();
    if (!item || !text || done.has(id)) continue;
    // A lost {title} would print a broken sentence on the site.
    if (!placeholders(item.en).every((p) => text.includes(p))) continue;
    done.set(id, { path: item.path, en: item.en, si: text });
  }
  return [...done.values()];
}
