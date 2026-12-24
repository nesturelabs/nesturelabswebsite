import Link from "next/link";
import * as db from "@nesturelabs/db/admin";
import { Button, Card } from "@nesturelabs/ui";
import { deleteBlogPost } from "@/lib/actions";

export default async function BlogPage() {
  const posts = await db.listBlogPosts();

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Blog</h1>
        <Link href="/blog/new">
          <Button>New post</Button>
        </Link>
      </div>
      <div className="flex flex-col gap-3">
        {posts.map((p) => (
          <Card key={p.id} className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="truncate font-medium">{p.title}</div>
              <div className="text-xs text-muted">
                /blog/{p.slug} · {p.category} · {p.publishedOn} · {p.published ? "published" : "draft"}
              </div>
            </div>
            <div className="flex flex-none gap-2">
              <Link href={`/blog/${p.id}`} className="text-sm text-accent hover:text-accent-bright">
                Edit
              </Link>
              <form action={deleteBlogPost.bind(null, p.id)}>
                <button type="submit" className="text-sm text-muted hover:text-red-400">
                  Delete
                </button>
              </form>
            </div>
          </Card>
        ))}
        {posts.length === 0 && <p className="text-sm text-muted">No posts yet.</p>}
      </div>
    </div>
  );
}
