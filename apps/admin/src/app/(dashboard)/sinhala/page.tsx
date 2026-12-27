import * as db from "@nesturelabs/db/admin";
import { defaultSiteContent, siteContentSchema, translationRows } from "@nesturelabs/content";
import { TranslationsForm } from "@/components/TranslationsForm";

// Server actions run under this limit; a batch of translations can take a minute or two.
export const maxDuration = 120;

export default async function SinhalaPage() {
  const stored = await db.getSiteSettings();
  const parsed = stored ? siteContentSchema.safeParse(stored) : null;
  const content = parsed?.success ? parsed.data : defaultSiteContent;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Sinhala</h1>
      <p className="max-w-3xl text-sm text-muted">
        The Sinhala version of the website at /si. It covers the Site Content text; blog posts, case studies and FAQs stay in
        English. Translate with AI, read it through, then save — nothing goes live until you do. When the English changes, the
        line is marked outdated and the site shows English until you update it.
      </p>
      <TranslationsForm rows={translationRows(content)} />
    </div>
  );
}
