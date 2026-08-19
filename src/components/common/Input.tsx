import { cn } from "@/lib/cn";
import type { InputHTMLAttributes, LabelHTMLAttributes, ReactNode } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
} & LabelHTMLAttributes<HTMLLabelElement> & { children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="flex flex-col gap-1 text-sm">
      <span className="font-medium text-zinc-700">{label}</span>
      {children}
    </label>
  );
}

export default function Input({ label, className, id, ...props }: InputProps) {
  const inputEl = (
    <input
      id={id}
      className={cn(
        "w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-purple-500 focus:ring-2 focus:ring-purple-100",
        className
      )}
      {...props}
    />
  );

  if (!label) return inputEl;

  return (
    <Field label={label} htmlFor={id}>
      {inputEl}
    </Field>
  );
}
