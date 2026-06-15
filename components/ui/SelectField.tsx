"use client";

import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helpText?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export default function SelectField({
  label,
  error,
  helpText,
  options,
  placeholder,
  id,
  className,
  required,
  ...props
}: SelectFieldProps) {
  const inputId = id ?? props.name;
  return (
    <div className="w-full">
      {label ? (
        <label htmlFor={inputId} className="mb-1.5 block text-xs font-semibold text-ink">
          {label}
          {required ? <span className="ml-0.5 text-primary">*</span> : null}
        </label>
      ) : null}
      <div className="relative">
        <select
          id={inputId}
          required={required}
          className={cn(
            "h-10 w-full appearance-none rounded-[8px] border bg-surface px-3 pr-9 text-sm text-ink shadow-purple-sm outline-none transition",
            "focus:border-brand focus:ring-2 focus:ring-soft",
            error ? "border-red-400" : "border-line",
            className
          )}
          {...props}
        >
          {placeholder ? <option value="">{placeholder}</option> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          size={15}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted"
        />
      </div>
      {error ? <p className="mt-1 text-xs font-medium text-red-600">{error}</p> : null}
      {!error && helpText ? <p className="mt-1 text-xs text-muted">{helpText}</p> : null}
    </div>
  );
}
