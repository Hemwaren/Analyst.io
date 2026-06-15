"use client";

import { useState } from "react";
import Link from "next/link";
import { KeyRound, Mail, MailCheck } from "lucide-react";
import AuthCard from "@/components/auth/AuthCard";
import InputField from "@/components/ui/InputField";
import GradientButton from "@/components/ui/GradientButton";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/toast";

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) {
      toast({ title: "Email required", description: "Enter your account email.", variant: "error" });
      return;
    }
    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      if (error) {
        toast({ title: "Could not send reset link", description: error.message, variant: "error" });
        return;
      }
      setSent(true);
    } catch (error) {
      toast({
        title: "Could not send reset link",
        description: error instanceof Error ? error.message : "Please try again.",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <AuthCard
        title="Check your inbox"
        subtitle="If an account exists for that email, a reset link is on its way."
        footer={
          <p>
            Remembered it?{" "}
            <Link href="/login" className="font-bold text-primary hover:underline">
              Back to sign in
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
            Open the link in the email to choose a new password.
          </p>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Reset your password"
      subtitle="Enter your account email and we will send a reset link."
      footer={
        <p>
          Remembered it?{" "}
          <Link href="/login" className="font-bold text-primary hover:underline">
            Back to sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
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
        <GradientButton type="submit" loading={loading} className="w-full">
          <KeyRound size={15} />
          Send reset link
        </GradientButton>
      </form>
    </AuthCard>
  );
}
