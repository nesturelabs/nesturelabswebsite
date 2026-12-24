import { BASE_PATH } from "@/lib/basePath";
import { Card } from "@nesturelabs/ui";
import { RestoreBackupForm } from "@/components/RestoreBackupForm";

export default function BackupPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-4">
      <h1 className="text-2xl font-semibold">Backup</h1>
      <Card>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wider text-muted">Download a backup</h2>
        <p className="mb-4 text-sm text-muted">
          One JSON file with site content, projects, testimonials, FAQ entries and blog posts. Take one before big
          edits — the database plan this site runs on keeps no backups of its own. Uploaded images and contact
          messages aren&apos;t included.
        </p>
        {/* A plain link, not next/link: it's a file download, not a page. */}
        <a
          href={`${BASE_PATH}/backup/download`}
          className="inline-flex items-center justify-center rounded-full bg-[#E50914] px-5 py-2.5 text-sm font-medium text-white shadow-[0_0_22px_rgba(229,9,20,0.35)] hover:bg-[#FF2323]"
        >
          Download backup
        </a>
      </Card>
      <Card>
        <h2 className="mb-1 text-sm font-semibold uppercase tracking-wider text-muted">Restore from a backup</h2>
        <p className="mb-4 text-sm text-muted">
          Puts everything in the backup back as it was. Anything created after the backup was taken is kept, so
          restoring never deletes.
        </p>
        <RestoreBackupForm />
      </Card>
    </div>
  );
}
