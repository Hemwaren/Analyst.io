"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface GlassButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  size?: "sm" | "md" | "lg";
}

export default function GlassButton({
  loading = false,
  size = "md",
  className,
  children,
  disabled,
  ...props
}: GlassButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={cn(
        "glass inline-flex items-center justify-center gap-2 rounded-[10px] font-semibold text-primary shadow-purple-sm transition-all duration-200",
        "hover:bg-soft hover:shadow-purple-md active:scale-[0.98]",
        "disabled:cursor-not-allowed disabled:opacity-60",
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
