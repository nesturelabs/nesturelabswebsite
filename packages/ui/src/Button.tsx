import type { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "ghost" | "danger";

const variants: Record<Variant, string> = {
  primary:
    "bg-[#E50914] text-white hover:bg-[#FF2323] shadow-[0_0_22px_rgba(229,9,20,0.35)]",
  ghost:
    "bg-transparent border border-[#26262B] text-[#F5F5F5] hover:border-[#E50914]",
  danger: "bg-[#2A1012] text-[#FF6B6B] border border-[#4A1A1D] hover:bg-[#3A1317]",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
