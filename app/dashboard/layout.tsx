import { redirect } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Profile } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="glass-strong max-w-md rounded-card-lg p-8 text-center shadow-purple-lg">
          <h1 className="text-lg font-extrabold text-ink">Supabase is not configured</h1>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your .env.local file, run
            the SQL in the supabase folder, and restart the dev server.
          </p>
        </div>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle<Profile>();

  return (
    <AppShell
      userId={user.id}
      email={user.email ?? ""}
      fullName={profile?.full_name ?? (user.user_metadata?.full_name as string | undefined) ?? null}
      role={profile?.role ?? null}
      avatarUrl={profile?.avatar_url ?? null}
    >
      {children}
    </AppShell>
  );
}
