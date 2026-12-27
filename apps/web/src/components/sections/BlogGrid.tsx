"use client";

import { LocalLink as Link } from "@/components/ui/LocalLink";
import { CoverImage } from "@/components/ui/CoverImage";
import { motion } from "framer-motion";
import { RevealGroup, revealItem } from "@/components/ui/Reveal";
import { CategoryArt } from "@/components/ui/CategoryArt";
import type { BlogPostRecord } from "@nesturelabs/content";
import { readTime } from "@/lib/readTime";

export function BlogGrid({ posts }: { posts: BlogPostRecord[] }) {
  return (
    <RevealGroup id="blog-grid" className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" stagger={0.08}>
      {posts.map((post) => (
        <motion.article
          key={post.slug}
          data-mascot-card
          variants={revealItem}
          whileHover={{ y: -6 }}
          className="group flex flex-col overflow-hidden rounded-[18px] border border-border bg-[#141417]/[.88] transition-colors hover:border-accent"
        >
          <div className="relative aspect-[16/10]">
            {post.coverImageUrl ? (
              <CoverImage src={post.coverImageUrl} alt="" />
            ) : (
              <CategoryArt category={post.category} className="absolute inset-0" />
            )}
          </div>
          <div className="flex flex-1 flex-col gap-3 p-5">
            <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.14em] text-muted">
              <span className="rounded-full border border-border px-2 py-1 text-accent">
                {post.category.toUpperCase()}
              </span>
              <span>{readTime(post.body)}</span>
            </div>
            <h3 className="font-heading text-[17px] font-semibold leading-snug tracking-[-0.02em]">{post.title}</h3>
            <p className="text-[13px] leading-[1.55] text-muted">{post.excerpt}</p>
            <Link
              href={`/blog/${post.slug}`}
              className="mt-auto pt-2 text-[12.5px] text-accent transition-colors group-hover:text-accent-bright"
            >
              Read more →
            </Link>
          </div>
        </motion.article>
      ))}
    </RevealGroup>
  );
}
