import { BlogPostForm } from "@/components/BlogPostForm";

export default function NewBlogPostPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">New post</h1>
      <BlogPostForm defaultDate={new Date().toISOString().slice(0, 10)} />
    </div>
  );
}
