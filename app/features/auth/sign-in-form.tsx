"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowRight, Mail } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/app/hooks/useAuth";
import { Button } from "@/app/components/ui/button";
import { Field, Label } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { Tabs } from "@/app/components/ui/tabs";
import { ease } from "@/app/features/landing/components/motion";
import { AuthFooterLine, AuthShell, authLinkClass } from "@/app/features/auth/auth-shell";
import { PasswordChecklist, PasswordInput, checkPassword } from "@/app/features/auth/password-field";
import { apiErrorMessage } from "@/app/features/auth/utils";

export type SignInMode = "login" | "register";

const emptyForm = { firstName: "", lastName: "", email: "", password: "" };

const tabs = [
  { id: "login", label: "Log in" },
  { id: "register", label: "Create account" },
];

/** Login and registration on one page; `initialMode` comes from `?mode=register`. */
export function SignInForm({ initialMode }: { initialMode: SignInMode }) {
  const router = useRouter();
  const { loginMutation, registerMutation } = useAuth();
  const [isLogin, setIsLogin] = useState(initialMode === "login");
  const [formData, setFormData] = useState(emptyForm);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const switchMode = (login: boolean) => {
    if (login === isLogin) return;
    setIsLogin(login);
    setFormData(emptyForm);
  };

  const { isValid: isPasswordValid } = checkPassword(formData.password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isLogin && !isPasswordValid) {
      toast.error("Please ensure your password meets all requirements.");
      return;
    }

    try {
      if (isLogin) {
        const res = await loginMutation.mutateAsync({
          email: formData.email,
          password: formData.password,
        });
        toast.success("Logged in successfully!");
        if (res?.user?.role === "admin" || res?.user?.role === "super_admin") {
          router.push("/admin");
        } else {
          router.push("/dashboard");
        }
      } else {
        await registerMutation.mutateAsync({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
        });
        toast.success("Account created! Please verify your email.");
        router.push(`/verify-email?email=${encodeURIComponent(formData.email)}`);
      }
    } catch (error) {
      toast.error(apiErrorMessage(error, "An error occurred. Please try again."));
    }
  };

  const isLoading = loginMutation.isPending || registerMutation.isPending;

  return (
    <AuthShell
      eyebrow={isLogin ? "Welcome back" : "Free for students"}
      title={isLogin ? "Log in to your account" : "Create your account"}
      description={
        isLogin
          ? "Pick up where you left off — your applications and profile are waiting."
          : "Set up your profile in minutes and start applying to verified SIWES placements."
      }
      footer={
        <AuthFooterLine>
          {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
          <button type="button" onClick={() => switchMode(!isLogin)} className={authLinkClass}>
            {isLogin ? "Sign up" : "Log in"}
          </button>
        </AuthFooterLine>
      }
    >
      <Tabs
        tabs={tabs}
        activeTab={isLogin ? "login" : "register"}
        onChange={(id) => switchMode(id === "login")}
        className="mb-6 flex w-full [&>button]:flex-1 [&>button]:justify-center"
      />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {!isLogin && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease }}
            className="grid grid-cols-2 gap-3"
          >
            <Field label="First name" htmlFor="firstName">
              <Input
                id="firstName"
                name="firstName"
                required={!isLogin}
                autoComplete="given-name"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Ada"
              />
            </Field>
            <Field label="Last name" htmlFor="lastName">
              <Input
                id="lastName"
                name="lastName"
                required={!isLogin}
                autoComplete="family-name"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Lovelace"
              />
            </Field>
          </motion.div>
        )}

        <Field label="Email address" htmlFor="email">
          <Input
            id="email"
            type="email"
            name="email"
            required
            autoComplete="email"
            icon={<Mail />}
            value={formData.email}
            onChange={handleChange}
            placeholder="you@university.edu"
          />
        </Field>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="password">Password</Label>
            {isLogin && (
              <Link href="/forgot-password" className={authLinkClass}>
                Forgot password?
              </Link>
            )}
          </div>
          <PasswordInput
            id="password"
            name="password"
            required
            autoComplete={isLogin ? "current-password" : "new-password"}
            value={formData.password}
            onChange={handleChange}
            placeholder={isLogin ? "Enter your password" : "Create a strong password"}
          />
          <PasswordChecklist password={formData.password} show={!isLogin} />
        </div>

        <Button
          type="submit"
          size="lg"
          className="mt-1 w-full"
          loading={isLoading}
          disabled={!isLogin && !isPasswordValid}
        >
          {isLogin ? "Log in" : "Create account"}
          {!isLoading && <ArrowRight className="transition-transform group-hover/button:translate-x-0.5" />}
        </Button>
      </form>
    </AuthShell>
  );
}
