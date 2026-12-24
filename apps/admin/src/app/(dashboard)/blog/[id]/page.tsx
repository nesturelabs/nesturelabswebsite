import { notFound } from "next/navigation";
import * as db from "@nesturelabs/db/admin";
import { BlogPostForm } from "@/components/BlogPostForm";

export default async function EditBlogPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await db.getBlogPost(id);
  if (!post) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Edit post</h1>
      <BlogPostForm post={post} />
    </div>
  );
}
