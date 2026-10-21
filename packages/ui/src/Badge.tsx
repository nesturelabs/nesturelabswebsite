import type { HTMLAttributes } from "react";

export function Badge({ className = "", ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border border-[#26262B] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#A1A1AA] ${className}`}
      {...props}
    />
  );
}
