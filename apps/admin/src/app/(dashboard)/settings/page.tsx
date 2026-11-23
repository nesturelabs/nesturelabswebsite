import * as db from "@nesturelabs/db/admin";
import { defaultSiteContent, siteContentSchema } from "@nesturelabs/content";
import { SettingsForm } from "@/components/SettingsForm";

export default async function SettingsPage() {
  const stored = await db.getSiteSettings();
  const parsed = stored ? siteContentSchema.safeParse(stored) : null;
  const initial = parsed?.success ? parsed.data : defaultSiteContent;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Site content</h1>
      <SettingsForm initial={initial} />
    </div>
  );
}
