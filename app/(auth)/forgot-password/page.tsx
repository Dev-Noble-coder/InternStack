"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { authService } from "@/app/services/auth.service";
import { Button } from "@/app/components/ui/button";
import { Field } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { AuthFooterLine, AuthShell, authLinkClass } from "@/app/features/auth/auth-shell";
import { apiErrorMessage } from "@/app/features/auth/utils";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    try {
      await authService.forgotPassword({ email });
      toast.success("If the account exists, a reset code was sent.");
      router.push(`/reset-password?email=${encodeURIComponent(email)}`);
    } catch (error) {
      toast.error(apiErrorMessage(error, "Failed to send reset code. Please try again."));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      icon={<KeyRound />}
      eyebrow="Account recovery"
      title="Forgot your password?"
      description="Enter your email address and we'll send you a 6-digit code to reset your password."
      back={{ href: "/sign-in", label: "Back to login" }}
      footer={
        <AuthFooterLine>
          Remembered it?{" "}
          <Link href="/sign-in" className={authLinkClass}>
            Log in
          </Link>
        </AuthFooterLine>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="Email address" htmlFor="email">
          <Input
            id="email"
            type="email"
            required
            autoComplete="email"
            icon={<Mail />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@university.edu"
          />
        </Field>

        <Button type="submit" size="lg" className="mt-1 w-full" loading={isLoading} disabled={!email}>
          Send reset code
          {!isLoading && <ArrowRight className="transition-transform group-hover/button:translate-x-0.5" />}
        </Button>
      </form>
    </AuthShell>
  );
}
