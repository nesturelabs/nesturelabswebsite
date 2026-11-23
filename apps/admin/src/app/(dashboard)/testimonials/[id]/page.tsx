import { notFound } from "next/navigation";
import * as db from "@nesturelabs/db/admin";
import { TestimonialForm } from "@/components/TestimonialForm";

export default async function EditTestimonialPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const testimonial = await db.getTestimonial(id);
  if (!testimonial) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Edit testimonial</h1>
      <TestimonialForm testimonial={testimonial} />
    </div>
  );
}
