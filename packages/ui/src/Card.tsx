import type { HTMLAttributes } from "react";

export function Card({ className = "", ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-2xl border border-[#26262B] bg-[#121214]/80 p-5 ${className}`}
      {...props}
    />
  );
}
