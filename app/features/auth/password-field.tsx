"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Circle, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { Input, type InputProps } from "@/app/components/ui/input";
import { ease } from "@/app/features/landing/components/motion";
import { cn } from "@/app/lib/utils";

/** The rules a new password must meet. All four must pass. */
export function checkPassword(password: string) {
  const checks = [
    { met: password.length >= 8, text: "8+ characters" },
    { met: /[A-Z]/.test(password), text: "Uppercase letter" },
    { met: /[a-z]/.test(password), text: "Lowercase letter" },
    { met: /[0-9]/.test(password), text: "Number" },
  ];
  const strength = checks.filter((check) => check.met).length;
  return { checks, strength, isValid: strength === checks.length };
}

/** A password input with a lock icon and a show/hide toggle. */
export function PasswordInput(props: Omit<InputProps, "type" | "icon" | "trailing">) {
  const [visible, setVisible] = useState(false);
  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      icon={<LockKeyhole />}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="flex size-8 items-center justify-center rounded-lg text-fg-caption transition-colors outline-none hover:bg-surface-2 hover:text-fg-heading focus-visible:ring-2 focus-visible:ring-brand/20"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      }
    />
  );
}

const meterTone = (strength: number) =>
  strength <= 2 ? "bg-error-500" : strength === 3 ? "bg-warning-500" : "bg-success-500";

/** A four-step strength meter and the list of rules, shown once the user starts typing. */
export function PasswordChecklist({ password, show = true }: { password: string; show?: boolean }) {
  const { checks, strength } = checkPassword(password);
  return (
    <AnimatePresence initial={false}>
      {show && password.length > 0 && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.3, ease }}
          className="overflow-hidden"
        >
          <div className="flex flex-col gap-2.5 pt-1" aria-live="polite">
            <div className="flex gap-1.5" aria-hidden>
              {[1, 2, 3, 4].map((level) => (
                <span
                  key={level}
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition-colors duration-500",
                    strength >= level ? meterTone(strength) : "bg-surface-2",
                  )}
                />
              ))}
            </div>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5">
              {checks.map((check) => (
                <li
                  key={check.text}
                  className={cn(
                    "flex items-center gap-1.5 type-caption transition-colors",
                    check.met ? "text-success-700" : "text-fg-caption",
                  )}
                >
                  {check.met ? (
                    <CheckCircle2 className="size-3.5 shrink-0 text-success-500" />
                  ) : (
                    <Circle className="size-3.5 shrink-0" />
                  )}
                  {check.text}
                  <span className="sr-only">{check.met ? "(met)" : "(not met)"}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
