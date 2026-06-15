"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface GradientButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  size?: "sm" | "md" | "lg";
}

export default function GradientButton({
  loading = false,
  size = "md",
  className,
  children,
  disabled,
  ...props
}: GradientButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={cn(
        "gradient-primary inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold text-white shadow-purple-md transition-all duration-200",
        "hover:shadow-purple-lg hover:brightness-110 active:scale-[0.98]",
        "disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:brightness-100 disabled:hover:shadow-purple-md",
        size === "sm" && "h-8 px-3.5 text-xs",
        size === "md" && "h-10 px-5 text-sm",
        size === "lg" && "h-12 px-7 text-base",
        className
      )}
      {...props}
    >
      {loading ? <Loader2 size={size === "sm" ? 14 : 16} className="animate-spin" /> : null}
      {children}
    </button>
  );
}
