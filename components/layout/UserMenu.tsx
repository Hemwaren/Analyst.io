"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronDown, LogOut, Settings, UserRound } from "lucide-react";
import DropdownMenu, { DropdownDivider, DropdownItem } from "@/components/ui/DropdownMenu";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/toast";

interface UserMenuProps {
  email: string;
  fullName: string | null;
  role: string | null;
  avatarUrl: string | null;
}

function initialsOf(name: string | null, email: string): string {
  const source = name?.trim() || email;
  const parts = source.replace(/@.*$/, "").split(/[\s._-]+/).filter(Boolean);
  const first = parts[0]?.[0] ?? "A";
  const second = parts[1]?.[0] ?? "";
  return `${first}${second}`.toUpperCase();
}

export default function UserMenu({ email, fullName, role, avatarUrl }: UserMenuProps) {
  const router = useRouter();
  const { toast } = useToast();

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

  return (
    <DropdownMenu
      width="w-60"
      trigger={
        <button
          type="button"
          className="flex items-center gap-2.5 rounded-[10px] px-1.5 py-1 transition hover:bg-softer"
        >
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt="Profile"
              className="h-8.5 w-8.5 rounded-full border border-soft object-cover shadow-purple-sm"
            />
          ) : (
            <span className="gradient-soft flex h-8.5 w-8.5 items-center justify-center rounded-full text-[11px] font-bold text-white shadow-purple-sm">
              {initialsOf(fullName, email)}
            </span>
          )}
          <span className="hidden text-left md:block">
            <span className="block max-w-[140px] truncate text-xs font-bold text-ink">
              {fullName || email}
            </span>
            <span className="block max-w-[140px] truncate text-[10.5px] text-muted">
              {role || "Analyst"}
            </span>
          </span>
          <ChevronDown size={13} className="hidden text-muted md:block" />
        </button>
      }
    >
      <div className="border-b border-line px-3.5 pb-2.5 pt-1.5">
        <p className="truncate text-xs font-bold text-ink">{fullName || "Workspace member"}</p>
        <p className="truncate text-[10.5px] text-muted">{email}</p>
      </div>
      <div className="pt-1">
        <Link href="/dashboard/settings">
          <DropdownItem>
            <UserRound size={14} />
            Profile
          </DropdownItem>
        </Link>
        <Link href="/dashboard/settings">
          <DropdownItem>
            <Settings size={14} />
            Settings
          </DropdownItem>
        </Link>
        <DropdownDivider />
        <DropdownItem onClick={handleLogout} danger>
          <LogOut size={14} />
          Sign out
        </DropdownItem>
      </div>
    </DropdownMenu>
  );
}
