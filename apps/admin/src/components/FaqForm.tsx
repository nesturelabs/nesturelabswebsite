"use client";

import { Button, Input, Textarea, FieldLabel } from "@nesturelabs/ui";
import { saveFaq } from "@/lib/actions";
import type { FaqItem } from "@nesturelabs/db";

export function FaqForm({ faq }: { faq?: FaqItem }) {
  return (
    <form action={(fd) => saveFaq(faq?.id ?? null, fd)} className="flex max-w-xl flex-col gap-4">
      <div>
        <FieldLabel>Question</FieldLabel>
        <Input name="question" required defaultValue={faq?.question} />
      </div>
      <div>
        <FieldLabel>Answer</FieldLabel>
        <Textarea name="answer" required rows={4} defaultValue={faq?.answer} />
      </div>
      <div>
        <FieldLabel>Display order</FieldLabel>
        <Input name="order" type="number" defaultValue={faq?.order ?? 0} />
      </div>
      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" name="published" defaultChecked={faq?.published ?? true} />
        Published on the live site
      </label>
      <Button type="submit">Save FAQ</Button>
    </form>
  );
}
