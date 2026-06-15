"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, MailCheck, UserPlus, UserRound } from "lucide-react";
import AuthCard from "@/components/auth/AuthCard";
import InputField from "@/components/ui/InputField";
import GradientButton from "@/components/ui/GradientButton";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/toast";

export default function SignupPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (fullName.trim().length < 2) {
      toast({ title: "Name required", description: "Enter your full name.", variant: "error" });
      return;
    }
    if (password.length < 8) {
      toast({ title: "Weak password", description: "Use at least 8 characters.", variant: "error" });
      return;
    }
    if (password !== confirm) {
      toast({ title: "Passwords do not match", description: "Re-enter the confirmation.", variant: "error" });
      return;
    }
    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });
      if (error) {
        toast({ title: "Sign up failed", description: error.message, variant: "error" });
        return;
      }

      if (data.session && data.user) {
        // Email confirmation is disabled: ensure the profile row exists and go in.
        await supabase
          .from("profiles")
          .upsert({ id: data.user.id, full_name: fullName.trim() }, { onConflict: "id" });
        toast({ title: "Welcome to Analyst.io", description: "Your workspace is ready.", variant: "success" });
        router.push("/dashboard");
        router.refresh();
        return;
      }

      // Email confirmation is enabled: show the check-your-inbox state.
      setAwaitingConfirmation(true);
    } catch (error) {
      toast({
        title: "Sign up failed",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  if (awaitingConfirmation) {
    return (
      <AuthCard
        title="Confirm your email"
        subtitle="We sent a confirmation link to your inbox."
        footer={
          <p>
            Confirmed already?{" "}
            <Link href="/login" className="font-bold text-primary hover:underline">
              Sign in
            </Link>
          </p>
        }
      >
        <div className="flex flex-col items-center py-4 text-center">
          <span className="gradient-light flex h-12 w-12 items-center justify-center rounded-card shadow-purple-md">
            <MailCheck size={22} className="text-white" />
          </span>
          <p className="mt-4 text-sm font-semibold text-ink">{email.trim()}</p>
          <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted">
            Open the link in the email to activate your account, then sign in to enter your workspace.
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Create your workspace"
      subtitle="Set up your Analyst.io account in under a minute."
      footer={
        <p>
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          label="Full name"
          name="fullName"
          autoComplete="name"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          placeholder="Niki Zefanya"
          icon={<UserRound size={14} />}
          required
        />
        <InputField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@company.com"
          icon={<Mail size={14} />}
          required
        />
        <InputField
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="At least 8 characters"
          icon={<Lock size={14} />}
          helpText="Use at least 8 characters."
          required
        />
        <InputField
          label="Confirm password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          placeholder="Repeat your password"
          icon={<Lock size={14} />}
          required
        />
        <GradientButton type="submit" loading={loading} className="w-full">
          <UserPlus size={15} />
          Create account
        </GradientButton>
      </form>
    </AuthCard>
  );
}
