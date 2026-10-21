import { prisma } from "@nesturelabs/db";
import { defaultSiteContent, siteContentSchema } from "@nesturelabs/content";
import { SettingsForm } from "@/components/SettingsForm";

export default async function SettingsPage() {
  const row = await prisma.siteSettings.findUnique({ where: { id: "main" } });
  const parsed = row ? siteContentSchema.safeParse(row.content) : null;
  const initial = parsed?.success ? parsed.data : defaultSiteContent;

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Site content</h1>
      <SettingsForm initial={initial} />
    </div>
  );
}
