import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, Clock } from "lucide-react";

interface ToolCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  estimatedTime: string;
  href: string;
}

export default function ToolCard({ icon: Icon, title, description, estimatedTime, href }: ToolCardProps) {
  return (
    <div className="group flex flex-col rounded-card-lg border border-line bg-surface p-6 shadow-purple-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-lavender hover:shadow-purple-md">
      <div className="gradient-primary flex h-12 w-12 items-center justify-center rounded-card shadow-purple-md">
        <Icon size={22} className="text-white" />
      </div>
      <h3 className="mt-4 text-base font-bold text-ink">{title}</h3>
      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted">{description}</p>
      <div className="mt-5 flex items-center justify-between">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-softer px-2.5 py-1 text-[11px] font-semibold text-primary">
          <Clock size={11} />
          {estimatedTime}
        </span>
        <Link
          href={href}
          className="inline-flex items-center gap-1.5 rounded-[10px] border border-soft bg-softer px-3.5 py-2 text-xs font-bold text-primary transition group-hover:gradient-primary group-hover:text-white group-hover:shadow-purple-md"
        >
          Open tool
          <ArrowRight size={13} />
        </Link>
      </div>
    </div>
  );
}
