import Image from "next/image";
import type { Components } from "react-markdown";
import { canOptimize } from "@/lib/images";

/** How markdown from the admin (blog posts, case studies) is styled. react-markdown drops raw HTML; keep it that way. */
export const markdown: Components = {
  h2: ({ children }) => (
    <h2 className="mt-12 font-heading text-[24px] font-semibold tracking-[-0.02em] text-foreground">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-8 font-heading text-[19px] font-semibold tracking-[-0.02em] text-foreground">{children}</h3>
  ),
  p: ({ children }) => <p className="mt-5 leading-[1.8]">{children}</p>,
  ul: ({ children }) => <ul className="mt-5 flex list-disc flex-col gap-2 pl-5">{children}</ul>,
  ol: ({ children }) => <ol className="mt-5 flex list-decimal flex-col gap-2 pl-5">{children}</ol>,
  a: ({ href, children }) => (
    <a href={href} className="text-accent underline-offset-4 hover:text-accent-bright hover:underline">
      {children}
    </a>
  ),
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  blockquote: ({ children }) => (
    <blockquote className="mt-6 border-l-2 border-accent pl-5 italic text-foreground/80">{children}</blockquote>
  ),
  code: ({ children }) => (
    <code className="rounded bg-[#1A1A1D] px-1.5 py-0.5 font-mono text-[0.9em] text-foreground">{children}</code>
  ),
  pre: ({ children }) => (
    <pre className="mt-6 overflow-x-auto rounded-xl border border-border bg-[#0E0E10] p-4 text-[13px]">{children}</pre>
  ),
  img: ({ src, alt }) => {
    if (typeof src !== "string") return null;
    const className = "mt-6 w-full rounded-xl border border-border";
    // Hosts next.config doesn't allow (see canOptimize) fall back to a plain <img> rather than breaking.
    if (!canOptimize(src)) {
      // eslint-disable-next-line @next/next/no-img-element -- see above
      return <img src={src} alt={alt ?? ""} className={className} />;
    }
    // Real size unknown: width/height only set the request size and a placeholder ratio;
    // height:auto lets the loaded image keep its own aspect ratio.
    return (
      <Image
        src={src}
        alt={alt ?? ""}
        width={1440}
        height={810}
        sizes="(max-width: 760px) 100vw, 720px"
        className={className}
        style={{ height: "auto" }}
      />
    );
  },
};
