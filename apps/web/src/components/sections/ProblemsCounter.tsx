"use client";

import { useMascotMeta } from "@/components/mascot/context/MascotContext";

export function ProblemsCounter({ total }: { total: number }) {
  const solved = useMascotMeta<{ count: number; total: number }>("problems-solved");
  const count = solved?.count ?? 0;

  return (
    <div className="mt-6 flex w-fit flex-col gap-1.5 rounded-2xl border border-border bg-[#141417]/[.88] px-5 py-4">
      <div className="font-mono text-[9.5px] tracking-[0.18em] text-muted">PROBLEMS SOLVED</div>
      <div className="font-heading text-[30px] font-bold tracking-[-0.02em]">
        {count} <span className="text-muted">/ {total}</span>
      </div>
    </div>
  );
}
