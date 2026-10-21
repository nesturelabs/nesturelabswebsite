import Link from "next/link";
import { prisma } from "@nesturelabs/db";
import { Button, Card } from "@nesturelabs/ui";
import { deleteProject } from "@/lib/actions";

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({ orderBy: { order: "asc" } });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Portfolio</h1>
        <Link href="/projects/new">
          <Button>New project</Button>
        </Link>
      </div>
      <div className="flex flex-col gap-3">
        {projects.map((p) => (
          <Card key={p.id} className="flex items-center justify-between gap-4">
            <div>
              <div className="font-medium">{p.title}</div>
              <div className="text-xs text-muted">
                {p.sector} · {p.category} · {p.published ? "published" : "draft"}
              </div>
            </div>
            <div className="flex gap-2">
              <Link href={`/projects/${p.id}`} className="text-sm text-accent hover:text-accent-bright">
                Edit
              </Link>
              <form action={deleteProject.bind(null, p.id)}>
                <button type="submit" className="text-sm text-muted hover:text-red-400">
                  Delete
                </button>
              </form>
            </div>
          </Card>
        ))}
        {projects.length === 0 && <p className="text-sm text-muted">No projects yet.</p>}
      </div>
    </div>
  );
}
