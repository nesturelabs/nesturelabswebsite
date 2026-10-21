import { notFound } from "next/navigation";
import { prisma } from "@nesturelabs/db";
import { FaqForm } from "@/components/FaqForm";

export default async function EditFaqPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const faq = await prisma.faqItem.findUnique({ where: { id } });
  if (!faq) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Edit FAQ entry</h1>
      <FaqForm faq={faq} />
    </div>
  );
}
