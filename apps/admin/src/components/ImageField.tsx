"use client";

import { useRef, useState, useTransition, type ChangeEvent } from "react";
import { Button, Input, FieldLabel } from "@nesturelabs/ui";
import { uploadImage } from "@/lib/actions";
import { checkImage, IMAGE_TYPES } from "@/lib/media";

/** An image URL input that can also upload. The URL submits with the surrounding form under `name`; pasting one still works. */
export function ImageField({ name, label, defaultValue }: { name: string; label: string; defaultValue?: string | null }) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [error, setError] = useState<string | null>(null);
  const [uploading, startUpload] = useTransition();
  const picker = useRef<HTMLInputElement>(null);

  function onPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // so picking the same file again still fires
    if (!file) return;
    // Checked here too, so a wrong or oversized file fails at once instead of after uploading megabytes.
    const problem = checkImage(file);
    if (problem) {
      setError(problem);
      return;
    }
    const fd = new FormData();
    fd.set("file", file);
    startUpload(async () => {
      const result = await uploadImage(fd);
      if ("url" in result) {
        setUrl(result.url);
        setError(null);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div>
      <FieldLabel>{label}</FieldLabel>
      <div className="flex gap-2">
        <Input name={name} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://… or upload one" />
        <Button type="button" variant="ghost" onClick={() => picker.current?.click()} disabled={uploading}>
          {uploading ? "Uploading…" : "Upload"}
        </Button>
        {/* No name: the file itself never posts with the form, only the URL the upload returns. */}
        <input ref={picker} type="file" accept={Object.keys(IMAGE_TYPES).join(",")} onChange={onPick} hidden />
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-400">
          {error}
        </p>
      )}
      {url && (
        // eslint-disable-next-line @next/next/no-img-element -- a preview of an arbitrary URL; next/image would need its host configured
        <img src={url} alt="" className="mt-2 h-24 max-w-[220px] rounded-lg border border-border object-cover" />
      )}
    </div>
  );
}
