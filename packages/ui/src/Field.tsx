import type { InputHTMLAttributes, TextareaHTMLAttributes, ReactNode } from "react";

export function FieldLabel({ children }: { children: ReactNode }) {
  return (
    <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-[#A1A1AA]">
      {children}
    </label>
  );
}

const fieldClass =
  "w-full rounded-lg border border-[#26262B] bg-[#121214] px-3.5 py-2.5 text-sm text-[#F5F5F5] outline-none transition-colors placeholder:text-[#52525B] focus:border-[#E50914]";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${fieldClass} ${props.className ?? ""}`} />;
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={`${fieldClass} ${props.className ?? ""}`} />;
}
