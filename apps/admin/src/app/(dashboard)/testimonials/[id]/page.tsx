import { notFound } from "next/navigation";
import { prisma } from "@nesturelabs/db";
import { TestimonialForm } from "@/components/TestimonialForm";

export default async function EditTestimonialPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const testimonial = await prisma.testimonial.findUnique({ where: { id } });
  if (!testimonial) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Edit testimonial</h1>
      <TestimonialForm testimonial={testimonial} />
    </div>
  );
}
