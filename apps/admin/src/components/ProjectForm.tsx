"use client";

import { Button, Input, Textarea, FieldLabel } from "@nesturelabs/ui";
import { saveProject } from "@/lib/actions";
import { ImageField } from "@/components/ImageField";
import { ScreenshotsField } from "@/components/ScreenshotsField";
import { AiDraft } from "@/components/AiDraft";
import type { Project } from "@nesturelabs/db";

export function ProjectForm({ project }: { project?: Project }) {
  return (
    <form action={(fd) => saveProject(project?.id ?? null, fd)} className="flex max-w-xl flex-col gap-4">
      <div>
        <FieldLabel>Title</FieldLabel>
        <Input name="title" required defaultValue={project?.title} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel>Sector</FieldLabel>
          <Input name="sector" required defaultValue={project?.sector} placeholder="Logistics" />
        </div>
        <div>
          <FieldLabel>Category</FieldLabel>
          <select
            name="category"
            defaultValue={project?.category ?? "web"}
            className="w-full rounded-lg border border-border bg-[#121214] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent"
          >
            <option value="web">Web</option>
            <option value="mobile">Mobile</option>
            <option value="ai">AI</option>
            <option value="cloud">Cloud</option>
          </select>
        </div>
      </div>
      <div>
        <FieldLabel>Type</FieldLabel>
        <select
          name="kind"
          defaultValue={project?.kind ?? "client"}
          className="w-full rounded-lg border border-border bg-[#121214] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent"
        >
          <option value="client">Client project</option>
          <option value="product">Our own product</option>
        </select>
        <p className="mt-1.5 text-xs text-muted">Shown on the case study, and counted by the &quot;Client projects&quot; / &quot;Our own products&quot; stats.</p>
      </div>
      <div>
        <FieldLabel>Summary</FieldLabel>
        <Textarea name="summary" required rows={3} defaultValue={project?.summary} />
      </div>
      <div>
        <FieldLabel>Stack (comma separated)</FieldLabel>
        <Input name="stack" defaultValue={project?.stack?.join(", ")} placeholder="Next.js, PostgreSQL, AWS" />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel>Result highlight</FieldLabel>
          <Input name="result" defaultValue={project?.result ?? ""} placeholder="42% faster dispatch" />
        </div>
        <div>
          <FieldLabel>Display order</FieldLabel>
          <Input name="order" type="number" defaultValue={project?.order ?? 0} />
        </div>
      </div>
      <ImageField name="imageUrl" label="Image" defaultValue={project?.imageUrl} />
      <AiDraft kind="caseStudy" />
      <div>
        <FieldLabel>Case study</FieldLabel>
        <Textarea name="body" rows={12} defaultValue={project?.body ?? ""} />
        <p className="mt-1.5 text-xs text-muted">
          Markdown, shown on the project&apos;s own page (/portfolio/…). Use <code>## Heading</code>, <code>- list</code>,{" "}
          <code>**bold**</code>, <code>[text](https://link)</code>. Leave it empty and the page shows the summary alone.
        </p>
      </div>
      <div>
        <FieldLabel>Live URL</FieldLabel>
        <Input name="liveUrl" defaultValue={project?.liveUrl ?? ""} placeholder="https://..." />
        <p className="mt-1.5 text-xs text-muted">
          https only. The case study shows the site itself in a live preview when the site allows it, and a link either way.
        </p>
      </div>
      <fieldset className="flex flex-col gap-4 rounded-xl border border-border p-4">
        <legend className="px-1 text-xs text-muted">Our own product only: shown on /apps</legend>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel>Google Play link</FieldLabel>
            <Input name="playStoreUrl" defaultValue={project?.playStoreUrl ?? ""} placeholder="https://play.google.com/store/apps/..." />
          </div>
          <div>
            <FieldLabel>App Store link</FieldLabel>
            <Input name="appStoreUrl" defaultValue={project?.appStoreUrl ?? ""} placeholder="https://apps.apple.com/..." />
          </div>
        </div>
        <ScreenshotsField name="screenshots" defaultValue={project?.screenshots ?? []} />
        <p className="-mt-2 text-xs text-muted">
          With no store link the app shows as &quot;coming soon&quot; with a notify-me box; signups appear under Newsletter.
        </p>
      </fieldset>
      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" name="published" defaultChecked={project?.published ?? true} />
        Published on the live site
      </label>
      <Button type="submit">Save project</Button>
    </form>
  );
}
