"use client";

import { useState } from "react";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

interface AppShellProps {
  userId: string;
  email: string;
  fullName: string | null;
  role: string | null;
  avatarUrl: string | null;
  children: React.ReactNode;
}

export default function AppShell({ userId, email, fullName, role, avatarUrl, children }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar mobileOpen={mobileOpen} onCloseMobile={() => setMobileOpen(false)} />
      <Topbar
        userId={userId}
        email={email}
        fullName={fullName}
        role={role}
        avatarUrl={avatarUrl}
        onOpenMobileNav={() => setMobileOpen(true)}
      />
      <main className="pt-16 lg:pl-[224px]">
        <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </main>
    </div>
  );
}
