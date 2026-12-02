"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Mail, MailCheck } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/app/hooks/useAuth";
import { authService } from "@/app/services/auth.service";
import { Button } from "@/app/components/ui/button";
import { Field } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { AuthFooterLine, AuthShell, authLinkClass } from "@/app/features/auth/auth-shell";
import { CodeInput } from "@/app/features/auth/code-input";
import { apiErrorMessage } from "@/app/features/auth/utils";

/** Enter the 6-digit code emailed after registering. `initialEmail` comes from `?email=`. */
export function VerifyEmailForm({ initialEmail }: { initialEmail: string }) {
  const router = useRouter();
  const { verifyEmailMutation } = useAuth();

  const [email, setEmail] = useState(initialEmail);
  const [code, setCode] = useState("");
  const [isResending, setIsResending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      toast.error("Verification code must be exactly 6 digits.");
      return;
    }

    try {
      await verifyEmailMutation.mutateAsync({ email, code });
      toast.success("Email verified successfully! Please log in.");
      router.push("/sign-in");
    } catch (error) {
      toast.error(apiErrorMessage(error, "Invalid verification code."));
    }
  };

  const handleResend = async () => {
    if (!email) {
      toast.error("Please enter your email to resend the code.");
      return;
    }

    setIsResending(true);
    try {
      await authService.resendVerification({ email });
      toast.success("If the account exists, a verification code was sent.");
    } catch {
      toast.error("Failed to resend code. Please try again.");
    } finally {
      setIsResending(false);
    }
  };

  const isLoading = verifyEmailMutation.isPending;

  return (
    <AuthShell
      icon={<MailCheck />}
      eyebrow="Security check"
      title="Verify your email"
      description={
        initialEmail ? (
          <>
            We sent a 6-digit code to{" "}
            <span className="break-all type-body-sm-semibold text-fg-heading">{initialEmail}</span>.
            Enter it below to activate your account.
          </>
        ) : (
          "We sent a 6-digit verification code to your email. Enter it below to activate your account."
        )
      }
      back={{ href: "/sign-in", label: "Back to login" }}
      footer={
        <AuthFooterLine>
          Didn&apos;t receive the code?{" "}
          <button type="button" onClick={handleResend} disabled={isResending} className={authLinkClass}>
            {isResending ? "Sending..." : "Resend code"}
          </button>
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

        <Field
          label="Verification code"
          htmlFor="code"
          hint="Can't find it? Check your spam or promotions folder."
        >
          <CodeInput id="code" required value={code} onChange={setCode} autoFocus={!!initialEmail} />
        </Field>

        <Button
          type="submit"
          size="lg"
          className="mt-1 w-full"
          loading={isLoading}
          disabled={code.length !== 6}
        >
          Verify account
          {!isLoading && <ArrowRight className="transition-transform group-hover/button:translate-x-0.5" />}
        </Button>
      </form>
    </AuthShell>
  );
}
