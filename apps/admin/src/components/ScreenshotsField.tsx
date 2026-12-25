"use client";

import { useRef, useState, useTransition, type ChangeEvent } from "react";
import { Button, FieldLabel, Textarea } from "@nesturelabs/ui";
import { MAX_SCREENSHOTS } from "@nesturelabs/content/src/apps";
import { uploadImage } from "@/lib/actions";
import { checkImage, IMAGE_TYPES } from "@/lib/media";

/** Screenshot links, one per line, submitted under `name`; Upload adds the uploaded file's link as a new line. */
export function ScreenshotsField({ name, defaultValue }: { name: string; defaultValue: string[] }) {
  const [text, setText] = useState(defaultValue.join("\n"));
  const [error, setError] = useState<string | null>(null);
  const [uploading, startUpload] = useTransition();
  const picker = useRef<HTMLInputElement>(null);

  function onPick(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const problem = checkImage(file);
    if (problem) return setError(problem);
    const fd = new FormData();
    fd.set("file", file);
    startUpload(async () => {
      const result = await uploadImage(fd);
      if ("url" in result) {
        setText((t) => (t.trim() ? `${t.trimEnd()}\n${result.url}` : result.url));
        setError(null);
      } else {
        setError(result.error);
      }
    });
  }

  return (
    <div>
      <FieldLabel>Screenshots (one link per line, up to {MAX_SCREENSHOTS})</FieldLabel>
      <Textarea name={name} rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="https://…/screen-1.png" />
      <div className="mt-2 flex items-center gap-3">
        <Button type="button" variant="ghost" onClick={() => picker.current?.click()} disabled={uploading}>
          {uploading ? "Uploading…" : "Upload a screenshot"}
        </Button>
        <input ref={picker} type="file" accept={Object.keys(IMAGE_TYPES).join(",")} onChange={onPick} hidden />
        {error && (
          <p role="alert" className="text-xs text-red-400">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
