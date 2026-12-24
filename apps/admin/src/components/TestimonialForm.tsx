"use client";

import { Button, Input, Textarea, FieldLabel } from "@nesturelabs/ui";
import { saveTestimonial } from "@/lib/actions";
import { ImageField } from "@/components/ImageField";
import type { Testimonial } from "@nesturelabs/db";

export function TestimonialForm({ testimonial }: { testimonial?: Testimonial }) {
  return (
    <form action={(fd) => saveTestimonial(testimonial?.id ?? null, fd)} className="flex max-w-xl flex-col gap-4">
      <div>
        <FieldLabel>Quote</FieldLabel>
        <Textarea name="quote" required rows={3} defaultValue={testimonial?.quote} />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel>Client name</FieldLabel>
          <Input name="clientName" required defaultValue={testimonial?.clientName} />
        </div>
        <div>
          <FieldLabel>Rating (1-5)</FieldLabel>
          <Input name="rating" type="number" min={1} max={5} defaultValue={testimonial?.rating ?? 5} />
        </div>
        <div>
          <FieldLabel>Role</FieldLabel>
          <Input name="role" required defaultValue={testimonial?.role} placeholder="COO" />
        </div>
        <div>
          <FieldLabel>Company</FieldLabel>
          <Input name="company" required defaultValue={testimonial?.company} />
        </div>
      </div>
      <ImageField name="avatarUrl" label="Avatar" defaultValue={testimonial?.avatarUrl} />
      <div>
        <FieldLabel>Display order</FieldLabel>
        <Input name="order" type="number" defaultValue={testimonial?.order ?? 0} />
      </div>
      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" name="published" defaultChecked={testimonial?.published ?? true} />
        Published on the live site
      </label>
      <Button type="submit">Save testimonial</Button>
    </form>
  );
}
