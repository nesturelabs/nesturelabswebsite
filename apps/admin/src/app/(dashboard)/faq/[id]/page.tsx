import { notFound } from "next/navigation";
import * as db from "@nesturelabs/db/admin";
import { FaqForm } from "@/components/FaqForm";

export default async function EditFaqPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const faq = await db.getFaq(id);
  if (!faq) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Edit FAQ entry</h1>
      <FaqForm faq={faq} />
    </div>
  );
}
