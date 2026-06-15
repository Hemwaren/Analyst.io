"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, Sparkles, TrendingUp } from "lucide-react";
import CreateProjectDialog from "@/components/workspace/CreateProjectDialog";
import { useRouter } from "next/navigation";

interface WelcomeBannerProps {
  greeting: string;
  firstName: string;
}

export default function WelcomeBanner({ greeting, firstName }: WelcomeBannerProps) {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);

  return (
    <section className="gradient-primary relative overflow-hidden rounded-card-lg p-7 shadow-purple-lg sm:p-9">
      {/* Decorative orbs */}
      <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-24 right-32 h-56 w-56 rounded-full bg-lavender/25 blur-3xl" />
      <div className="pointer-events-none absolute right-10 top-1/2 hidden -translate-y-1/2 lg:block">
        <div className="glass-dark flex h-36 w-52 rotate-3 flex-col justify-between rounded-card-lg p-4 shadow-purple-lg">
          <TrendingUp size={20} className="text-white/80" />
          <div className="space-y-1.5">
            <div className="h-1.5 w-3/4 rounded-full bg-white/30" />
            <div className="h-1.5 w-1/2 rounded-full bg-white/20" />
            <div className="flex items-end gap-1 pt-1">
              {[10, 16, 12, 22, 18, 26].map((height, index) => (
                <span
                  key={index}
                  className="w-3.5 rounded-sm bg-gradient-to-t from-white/25 to-white/60"
                  style={{ height }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="relative max-w-xl">
        <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          {greeting}, {firstName}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-white/85">
          Your AI workspace is ready. Let&apos;s turn insights into impact.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-[10px] bg-white px-5 text-sm font-bold text-deep shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            <Plus size={15} />
            New Project
          </button>
          <Link
            href="/dashboard/copilot"
            className="glass-dark inline-flex h-10 items-center gap-2 rounded-[10px] px-5 text-sm font-bold text-white transition hover:bg-white/20"
          >
            <Sparkles size={15} />
            Ask AI Copilot
          </Link>
        </div>
      </div>

      <CreateProjectDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onSaved={() => router.refresh()}
      />
    </section>
  );
}
