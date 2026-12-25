"use client";

import { useActionState } from "react";
import { Button, Input, Textarea, FieldLabel } from "@nesturelabs/ui";
import { saveBlogPost } from "@/lib/actions";
import { ImageField } from "@/components/ImageField";
import { AiDraft } from "@/components/AiDraft";
import type { BlogPost } from "@nesturelabs/db";

const selectClass =
  "w-full rounded-lg border border-border bg-[#121214] px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent";

/** `defaultDate` comes from the server page, so a new post's date can't differ between server and client render. */
export function BlogPostForm({ post, defaultDate }: { post?: BlogPost; defaultDate?: string }) {
  const [state, formAction, pending] = useActionState(saveBlogPost.bind(null, post?.id ?? null), undefined);
  // After a failed save, show what was submitted rather than the stored post.
  const value = (field: string, stored?: string | null) => state?.values[field] ?? stored ?? undefined;

  return (
    <form action={formAction} className="flex max-w-3xl flex-col gap-4">
      <AiDraft kind="blog" />
      <div>
        <FieldLabel>Title</FieldLabel>
        <Input name="title" required defaultValue={value("title", post?.title)} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel>Slug</FieldLabel>
          <Input name="slug" defaultValue={value("slug", post?.slug)} placeholder="Leave blank to build it from the title" />
          <p className="mt-1.5 text-xs text-[#71717A]">The address: /blog/your-slug. Changing it breaks old links.</p>
        </div>
        <div>
          <FieldLabel>Category</FieldLabel>
          <select name="category" defaultValue={value("category", post?.category ?? "web")} className={selectClass}>
            <option value="web">Web</option>
            <option value="mobile">Mobile</option>
            <option value="ai">AI</option>
            <option value="cloud">Cloud</option>
          </select>
        </div>
      </div>
      <div>
        <FieldLabel>Excerpt</FieldLabel>
        <Textarea name="excerpt" rows={2} defaultValue={value("excerpt", post?.excerpt)} />
        <p className="mt-1.5 text-xs text-[#71717A]">Shown on the blog card and as the search description.</p>
      </div>
      <div>
        <FieldLabel>Body</FieldLabel>
        <Textarea name="body" rows={18} defaultValue={value("body", post?.body)} className="font-mono text-[13px]" />
        <p className="mt-1.5 text-xs text-[#71717A]">
          Markdown: a blank line between paragraphs, <code>## </code> for a heading, <code>- </code> for a list item,
          <code> **bold**</code>, <code>[text](https://link)</code>. Read time is worked out from this.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <ImageField name="coverImageUrl" label="Cover image" defaultValue={value("coverImageUrl", post?.coverImageUrl)} />
        <div>
          <FieldLabel>Publish date</FieldLabel>
          <Input name="publishedOn" type="date" required defaultValue={value("publishedOn", post?.publishedOn ?? defaultDate)} />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" name="published" defaultChecked={state ? state.values.published === "on" : (post?.published ?? true)} />
        Published on the live site
      </label>
      {state?.error && (
        <p role="alert" className="text-sm text-red-400">
          {state.error}
        </p>
      )}
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save post"}
        </Button>
      </div>
    </form>
  );
}
