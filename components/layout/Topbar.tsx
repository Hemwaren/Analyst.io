"use client";

import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import SearchBar from "./SearchBar";
import NotificationsMenu from "./NotificationsMenu";
import UserMenu from "./UserMenu";
import { pageTitleForPath } from "@/lib/utils/navigation";

interface TopbarProps {
  userId: string;
  email: string;
  fullName: string | null;
  role: string | null;
  avatarUrl: string | null;
  onOpenMobileNav: () => void;
}

export default function Topbar({ userId, email, fullName, role, avatarUrl, onOpenMobileNav }: TopbarProps) {
  const pathname = usePathname();
  const title = pageTitleForPath(pathname);

  return (
    <header className="fixed left-0 right-0 top-0 z-30 h-16 border-b border-line bg-surface/80 backdrop-blur-md lg:left-[224px]">
      <div className="flex h-full items-center gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={onOpenMobileNav}
          className="flex h-9 w-9 items-center justify-center rounded-[10px] text-muted transition hover:bg-softer lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>

        <h1 className="hidden min-w-0 shrink-0 truncate text-base font-extrabold tracking-tight text-ink md:block">
          {title}
        </h1>

        <div className="flex flex-1 justify-center px-2">
          <SearchBar />
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <NotificationsMenu userId={userId} />
          <UserMenu email={email} fullName={fullName} role={role} avatarUrl={avatarUrl} />
        </div>
      </div>
    </header>
  );
}
