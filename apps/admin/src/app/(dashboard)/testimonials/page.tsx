import Link from "next/link";
import { prisma } from "@nesturelabs/db";
import { Button, Card } from "@nesturelabs/ui";
import { deleteTestimonial } from "@/lib/actions";

export default async function TestimonialsPage() {
  const testimonials = await prisma.testimonial.findMany({ orderBy: { order: "asc" } });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Testimonials</h1>
        <Link href="/testimonials/new">
          <Button>New testimonial</Button>
        </Link>
      </div>
      <div className="flex flex-col gap-3">
        {testimonials.map((t) => (
          <Card key={t.id} className="flex items-center justify-between gap-4">
            <div>
              <div className="font-medium">
                {t.clientName} · {t.company}
              </div>
              <div className="max-w-md truncate text-xs text-muted">{t.quote}</div>
            </div>
            <div className="flex gap-2">
              <Link href={`/testimonials/${t.id}`} className="text-sm text-accent hover:text-accent-bright">
                Edit
              </Link>
              <form action={deleteTestimonial.bind(null, t.id)}>
                <button type="submit" className="text-sm text-muted hover:text-red-400">
                  Delete
                </button>
              </form>
            </div>
          </Card>
        ))}
        {testimonials.length === 0 && <p className="text-sm text-muted">No testimonials yet.</p>}
      </div>
    </div>
  );
}
