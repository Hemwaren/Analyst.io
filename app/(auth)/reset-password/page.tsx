"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck } from "lucide-react";
import AuthCard from "@/components/auth/AuthCard";
import InputField from "@/components/ui/InputField";
import GradientButton from "@/components/ui/GradientButton";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/toast";

export default function ResetPasswordPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 8) {
      toast({ title: "Weak password", description: "Use at least 8 characters.", variant: "error" });
      return;
    }
    if (password !== confirm) {
      toast({ title: "Passwords do not match", variant: "error" });
      return;
    }
    setLoading(true);
    try {
      const supabase = getSupabaseBrowserClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        toast({ title: "Could not update password", description: error.message, variant: "error" });
        return;
      }
      toast({ title: "Password updated", description: "You are signed in.", variant: "success" });
      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      toast({
        title: "Could not update password",
        description:
          error instanceof Error
            ? error.message
            : "Open this page from the reset link in your email, then try again.",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthCard
      title="Choose a new password"
      subtitle="You arrived here from a secure reset link."
      footer={
        <p>
          Done already?{" "}
          <Link href="/login" className="font-bold text-primary hover:underline">
            Back to sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <InputField
          label="New password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="At least 8 characters"
          icon={<Lock size={14} />}
          required
        />
        <InputField
          label="Confirm new password"
          name="confirm"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          placeholder="Repeat the new password"
          icon={<Lock size={14} />}
          required
        />
        <GradientButton type="submit" loading={loading} className="w-full">
          <ShieldCheck size={15} />
          Update password
        </GradientButton>
      </form>
    </AuthCard>
  );
}
