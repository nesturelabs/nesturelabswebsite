// Cost estimator maths. Prices come from Site Content as text (the admin editor edits strings), so they're
// parsed here; the same functions run in the browser (live range) and on the server (the range in the lead).

type Priced = { name: string; min: string; max: string };
export type EstimatorConfig = {
  currency: string;
  projectTypes: Priced[];
  features: Priced[];
  timelines: { name: string; multiplier: string }[];
};
export type EstimateChoice = { type: number; features: number[]; timeline: number };

/** "150,000" -> 150000; blank, negative or non-numeric -> null (that option isn't priced). */
export function parsePrice(text: string): number | null {
  const cleaned = text.replace(/[\s,]/g, "");
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  return Number(cleaned);
}

function range(p: Priced | undefined): { min: number; max: number } | null {
  const min = p ? parsePrice(p.min) : null;
  if (min === null) return null;
  const max = parsePrice(p!.max);
  return { min, max: max === null || max < min ? min : max };
}

/** The estimator is shown only once at least one project type has a price. */
export function estimatorReady(config: EstimatorConfig): boolean {
  return config.projectTypes.some((t) => range(t) !== null);
}

/** Base type + chosen features, times the timeline multiplier, rounded to the nearest 1,000. Null if the type isn't priced. */
export function estimateRange(choice: EstimateChoice, config: EstimatorConfig): { min: number; max: number } | null {
  const base = range(config.projectTypes[choice.type]);
  if (!base) return null;
  let { min, max } = base;
  for (const i of new Set(choice.features)) {
    const f = range(config.features[i]);
    if (f) {
      min += f.min;
      max += f.max;
    }
  }
  const m = parsePrice(config.timelines[choice.timeline]?.multiplier ?? "") ?? 1;
  const round = (n: number) => Math.round((n * m) / 1000) * 1000;
  return { min: round(min), max: round(max) };
}

export function formatMoney(amount: number, currency: string): string {
  const code = /^[A-Z]{3}$/.test(currency) ? currency : "LKR";
  return new Intl.NumberFormat("en", { style: "currency", currency: code, maximumFractionDigits: 0 }).format(amount);
}
