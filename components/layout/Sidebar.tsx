"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Briefcase,
  FileText,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  LayoutTemplate,
  Library,
  LogOut,
  Presentation,
  Settings,
  Sparkles,
  Users,
  Workflow,
  X,
  type LucideIcon,
} from "lucide-react";
import Logo from "./Logo";
import { SIDEBAR_BOTTOM, SIDEBAR_MAIN } from "@/lib/utils/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils/cn";

const ICONS: Record<string, LucideIcon> = {
  LayoutDashboard,
  FolderKanban,
  FileText,
  LayoutTemplate,
  Briefcase,
  Presentation,
  Workflow,
  Sparkles,
  BarChart3,
  Library,
  Users,
  Settings,
  HelpCircle,
};

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  const handleLogout = async () => {
    try {
      const supabase = getSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } catch (error) {
      toast({
        title: "Sign out failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "error",
      });
    }
  };

  const renderItem = (item: { label: string; href: string; icon: string }) => {
    const Icon = ICONS[item.icon] ?? FileText;
    const active = isActive(item.href);
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={onCloseMobile}
        className={cn(
          "group flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[13px] font-semibold transition-all duration-150",
          active
            ? "bg-soft text-primary shadow-purple-sm"
            : "text-muted hover:bg-softer hover:text-ink"
        )}
      >
        <Icon size={16.5} className={cn("shrink-0 transition", active ? "text-primary" : "text-gray-400 group-hover:text-primary")} />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  };

  return (
    <>
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[224px] flex-col border-r border-line bg-surface transition-transform duration-200 lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-start justify-between px-5 pb-4 pt-5">
          <Logo href="/dashboard" showTagline />
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-md p-1 text-muted hover:bg-soft lg:hidden"
            aria-label="Close menu"
          >
            <X size={16} />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
          {SIDEBAR_MAIN.map(renderItem)}
        </nav>

        <div className="space-y-0.5 border-t border-line px-3 py-3">
          {SIDEBAR_BOTTOM.map(renderItem)}
          <button
            type="button"
            onClick={handleLogout}
            className="group flex w-full items-center gap-2.5 rounded-[10px] px-3 py-2 text-[13px] font-semibold text-muted transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut size={16.5} className="shrink-0 text-gray-400 transition group-hover:text-red-500" />
            Logout
          </button>
        </div>
      </aside>
    </>
  );
}
