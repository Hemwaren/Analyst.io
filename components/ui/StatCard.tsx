import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  suffix?: string;
  caption?: string;
}

export default function StatCard({ icon: Icon, label, value, suffix, caption }: StatCardProps) {
  return (
    <div className="animate-rise rounded-card-lg border border-line bg-surface p-5 shadow-purple-sm transition hover:shadow-purple-md">
      <div className="flex items-start gap-4">
        <div className="gradient-soft flex h-11 w-11 shrink-0 items-center justify-center rounded-card shadow-purple-md">
          <Icon size={20} className="text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-muted">{label}</p>
          <p className="mt-1 text-2xl font-extrabold tracking-tight text-ink">
            {value}
            {suffix ? <span className="ml-1 text-sm font-semibold text-muted">{suffix}</span> : null}
          </p>
          {caption ? <p className="mt-0.5 truncate text-[11px] text-muted">{caption}</p> : null}
        </div>
      </div>
    </div>
  );
}
