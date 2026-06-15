"use client";

import { cn } from "@/lib/utils/cn";

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helpText?: string;
  icon?: React.ReactNode;
}

export default function InputField({
  label,
  error,
  helpText,
  icon,
  id,
  className,
  required,
  ...props
}: InputFieldProps) {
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
        {icon ? (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            {icon}
          </span>
        ) : null}
        <input
          id={inputId}
          required={required}
          className={cn(
            "h-10 w-full rounded-[8px] border bg-surface px-3 text-sm text-ink shadow-purple-sm outline-none transition placeholder:text-gray-400",
            "focus:border-brand focus:ring-2 focus:ring-soft",
            icon ? "pl-9" : null,
            error ? "border-red-400" : "border-line",
            className
          )}
          {...props}
        />
      </div>
      {error ? <p className="mt-1 text-xs font-medium text-red-600">{error}</p> : null}
      {!error && helpText ? <p className="mt-1 text-xs text-muted">{helpText}</p> : null}
    </div>
  );
}
