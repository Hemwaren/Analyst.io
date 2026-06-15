import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";

interface ModuleCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
  href: string;
}

export default function ModuleCard({ icon: Icon, title, description, href }: ModuleCardProps) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-4 rounded-card-lg border border-line bg-surface p-5 shadow-purple-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-lavender hover:shadow-purple-md"
    >
      <div className="gradient-primary flex h-11 w-11 shrink-0 items-center justify-center rounded-card shadow-purple-md transition-transform duration-200 group-hover:scale-105">
        <Icon size={20} className="text-white" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-bold text-ink transition group-hover:text-primary">{title}</h3>
        <p className="mt-1 text-xs leading-relaxed text-muted">{description}</p>
      </div>
      <span className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-softer text-primary opacity-0 transition group-hover:opacity-100">
        <ChevronRight size={14} />
      </span>
    </Link>
  );
}
