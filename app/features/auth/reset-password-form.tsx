"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, LockKeyhole, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { authService } from "@/app/services/auth.service";
import { Button } from "@/app/components/ui/button";
import { Field } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { AuthFooterLine, AuthShell, authLinkClass } from "@/app/features/auth/auth-shell";
import { CodeInput } from "@/app/features/auth/code-input";
import { PasswordChecklist, PasswordInput, checkPassword } from "@/app/features/auth/password-field";
import { apiErrorMessage } from "@/app/features/auth/utils";

/** Enter the emailed reset code and a new password. `initialEmail` comes from `?email=`. */
export function ResetPasswordForm({ initialEmail }: { initialEmail: string }) {
  const router = useRouter();

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { isValid: isPasswordValid } = checkPassword(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (code.length !== 6) {
      toast.error("Verification code must be exactly 6 digits.");
      return;
    }

    if (!isPasswordValid) {
      toast.error("Please ensure your new password meets all requirements.");
      return;
    }

    setIsLoading(true);
    try {
      await authService.resetPassword({ email, code, password });
      toast.success("Password reset successfully! You can now log in.");
      router.push("/sign-in");
    } catch (error) {
      toast.error(
        apiErrorMessage(error, "Failed to reset password. The code might be invalid or expired."),
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthShell
      icon={<LockKeyhole />}
      eyebrow="Secure access"
      title="Set a new password"
      description="Enter the 6-digit code sent to your email and choose a new password."
      back={{ href: "/sign-in", label: "Back to login" }}
      footer={
        <AuthFooterLine>
          Didn&apos;t get a code?{" "}
          <Link href="/forgot-password" className={authLinkClass}>
            Request a new one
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

        <Field label="Reset code" htmlFor="code">
          <CodeInput id="code" required value={code} onChange={setCode} autoFocus={!!initialEmail} />
        </Field>

        <Field label="New password" htmlFor="password">
          <PasswordInput
            id="password"
            required
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a strong password"
          />
          <PasswordChecklist password={password} />
        </Field>

        <Button
          type="submit"
          size="lg"
          className="mt-1 w-full"
          loading={isLoading}
          disabled={code.length !== 6 || !isPasswordValid}
        >
          Update password
          {!isLoading && <ArrowRight className="transition-transform group-hover/button:translate-x-0.5" />}
        </Button>
      </form>
    </AuthShell>
  );
}
