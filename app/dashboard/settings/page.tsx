"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Building2, KeyRound, LogOut, Save, ShieldCheck, UserRound } from "lucide-react";
import Breadcrumb from "@/components/ui/Breadcrumb";
import InputField from "@/components/ui/InputField";
import GradientButton from "@/components/ui/GradientButton";
import GlassButton from "@/components/ui/GlassButton";
import { useToast } from "@/components/ui/toast";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatDate } from "@/lib/utils/dates";

export default function SettingsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [memberSince, setMemberSince] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState("");
  const [company, setCompany] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const supabase = getSupabaseBrowserClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        setEmail(user.email ?? "");
        setMemberSince(user.created_at ?? "");
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", user.id)
          .maybeSingle();
        if (profile) {
          setFullName(profile.full_name ?? "");
          setRole(profile.role ?? "");
          setCompany(profile.company ?? "");
          setAvatarUrl(profile.avatar_url ?? "");
        } else {
          setFullName((user.user_metadata?.full_name as string | undefined) ?? "");
        }
      } catch {
        toast({ title: "Could not load profile", variant: "error" });
      } finally {
        setLoading(false);
      }
    })();
  }, [toast]);

  const handleSaveProfile = async () => {
    if (fullName.trim().length < 2) {
      toast({ title: "Enter your full name", variant: "error" });
      return;
    }
    setSavingProfile(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("Not signed in.");
      const { error } = await supabase.from("profiles").upsert(
        {
          id: user.id,
          full_name: fullName.trim(),
          role: role.trim() || null,
          company: company.trim() || null,
          avatar_url: avatarUrl.trim() || null,
        },
        { onConflict: "id" }
      );
      if (error) throw new Error(error.message);
      toast({ title: "Profile updated", variant: "success" });
      router.refresh();
    } catch (error) {
      toast({
        title: "Could not save profile",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword.length < 8) {
      toast({ title: "Weak password", description: "Use at least 8 characters.", variant: "error" });
      return;
    }
    if (newPassword !== confirmPassword) {
      toast({ title: "Passwords do not match", variant: "error" });
      return;
    }
    setSavingPassword(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw new Error(error.message);
      toast({ title: "Password updated", variant: "success" });
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      toast({
        title: "Could not update password",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSignOut = async () => {
    try {
      const supabase = getSupabaseBrowserClient();
      await supabase.auth.signOut();
      router.push("/login");
      router.refresh();
    } catch {
      toast({ title: "Sign out failed", variant: "error" });
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-8 w-48 rounded-card" />
        <div className="skeleton h-72 rounded-card-lg" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in max-w-3xl">
      <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: "Settings" }]} />

      <div className="mt-4">
        <h1 className="text-xl font-extrabold tracking-tight text-ink">Settings</h1>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Manage your profile, account security, and session.
        </p>
      </div>

      {/* Profile */}
      <section className="mt-6 rounded-card-lg border border-line bg-surface shadow-purple-sm">
        <div className="flex items-center gap-2 border-b border-line px-6 py-4">
          <UserRound size={15} className="text-primary" />
          <h2 className="text-sm font-bold text-ink">Profile</h2>
        </div>
        <div className="space-y-4 px-6 py-5">
          <div className="flex items-center gap-4">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt="Avatar preview"
                className="h-14 w-14 rounded-full border border-soft object-cover shadow-purple-sm"
              />
            ) : (
              <span className="gradient-soft flex h-14 w-14 items-center justify-center rounded-full text-base font-bold text-white shadow-purple-md">
                {(fullName.trim()[0] ?? email[0] ?? "A").toUpperCase()}
              </span>
            )}
            <div>
              <p className="text-sm font-bold text-ink">{email}</p>
              <p className="text-[11px] text-muted">Member since {formatDate(memberSince)}</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="Full name"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Niki Zefanya"
              required
            />
            <InputField
              label="Role"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              placeholder="Senior Business Analyst"
            />
            <InputField
              label="Company"
              value={company}
              onChange={(event) => setCompany(event.target.value)}
              placeholder="Acme Consulting"
              icon={<Building2 size={14} />}
            />
            <InputField
              label="Avatar URL"
              value={avatarUrl}
              onChange={(event) => setAvatarUrl(event.target.value)}
              placeholder="https://..."
              helpText="Optional link to a profile image."
            />
          </div>
          <div className="flex justify-end">
            <GradientButton size="sm" onClick={handleSaveProfile} loading={savingProfile}>
              <Save size={13} />
              Save profile
            </GradientButton>
          </div>
        </div>
      </section>

      {/* Security */}
      <section className="mt-6 rounded-card-lg border border-line bg-surface shadow-purple-sm">
        <div className="flex items-center gap-2 border-b border-line px-6 py-4">
          <ShieldCheck size={15} className="text-primary" />
          <h2 className="text-sm font-bold text-ink">Security</h2>
        </div>
        <div className="space-y-4 px-6 py-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField
              label="New password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              placeholder="At least 8 characters"
              icon={<KeyRound size={14} />}
            />
            <InputField
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Repeat the new password"
              icon={<KeyRound size={14} />}
            />
          </div>
          <div className="flex justify-end">
            <GradientButton size="sm" onClick={handleChangePassword} loading={savingPassword}>
              Update password
            </GradientButton>
          </div>
        </div>
      </section>

      {/* Session */}
      <section className="mt-6 rounded-card-lg border border-line bg-surface shadow-purple-sm">
        <div className="flex items-center gap-2 border-b border-line px-6 py-4">
          <LogOut size={15} className="text-primary" />
          <h2 className="text-sm font-bold text-ink">Session</h2>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-5">
          <p className="text-xs text-muted">Sign out of your workspace on this device.</p>
          <GlassButton size="sm" onClick={handleSignOut} className="!text-red-600">
            <LogOut size={13} />
            Sign out
          </GlassButton>
        </div>
      </section>
    </div>
  );
}
