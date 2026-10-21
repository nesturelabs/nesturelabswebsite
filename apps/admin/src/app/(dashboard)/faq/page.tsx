import Link from "next/link";
import { prisma } from "@nesturelabs/db";
import { Button, Card } from "@nesturelabs/ui";
import { deleteFaq } from "@/lib/actions";

export default async function FaqPage() {
  const faqs = await prisma.faqItem.findMany({ orderBy: { order: "asc" } });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">FAQ</h1>
        <Link href="/faq/new">
          <Button>New question</Button>
        </Link>
      </div>
      <div className="flex flex-col gap-3">
        {faqs.map((f) => (
          <Card key={f.id} className="flex items-center justify-between gap-4">
            <div className="font-medium">{f.question}</div>
            <div className="flex flex-none gap-2">
              <Link href={`/faq/${f.id}`} className="text-sm text-accent hover:text-accent-bright">
                Edit
              </Link>
              <form action={deleteFaq.bind(null, f.id)}>
                <button type="submit" className="text-sm text-muted hover:text-red-400">
                  Delete
                </button>
              </form>
            </div>
          </Card>
        ))}
        {faqs.length === 0 && <p className="text-sm text-muted">No FAQ entries yet.</p>}
      </div>
    </div>
  );
}
