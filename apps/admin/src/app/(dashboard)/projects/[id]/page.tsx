import { notFound } from "next/navigation";
import * as db from "@nesturelabs/db/admin";
import { ProjectForm } from "@/components/ProjectForm";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await db.getProject(id);
  if (!project) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Edit project</h1>
      <ProjectForm project={project} />
    </div>
  );
}
