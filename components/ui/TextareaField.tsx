"use client";

import { cn } from "@/lib/utils/cn";

interface TextareaFieldProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helpText?: string;
}

export default function TextareaField({
  label,
  error,
  helpText,
  id,
  className,
  required,
  rows = 4,
  ...props
}: TextareaFieldProps) {
  const inputId = id ?? props.name;
  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={inputId} className="mb-1.5 block text-xs font-semibold text-ink">
          {label}
          {required ? <span className="ml-0.5 text-primary">*</span> : null}
        </label>
      ) : null}
      <textarea
        id={inputId}
        rows={rows}
        required={required}
        className={cn(
          "w-full resize-y rounded-[8px] border bg-surface px-3 py-2.5 text-sm leading-relaxed text-ink shadow-purple-sm outline-none transition placeholder:text-gray-400",
          "focus:border-brand focus:ring-2 focus:ring-soft",
          error ? "border-red-400" : "border-line",
          className
        )}
        {...props}
      />
      {error ? <p className="mt-1 text-xs font-medium text-red-600">{error}</p> : null}
      {!error && helpText ? <p className="mt-1 text-xs text-muted">{helpText}</p> : null}
    </div>
  );
}
