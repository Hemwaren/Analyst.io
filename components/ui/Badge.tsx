import { cn } from "@/lib/utils/cn";

export default function Badge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
        className ?? "bg-soft text-deep"
      )}
    >
      {children}
    </span>
  );
}
