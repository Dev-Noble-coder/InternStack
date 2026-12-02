"use client";

import { useState } from "react";
import { cn } from "@/app/lib/utils";

/**
 * A one-time-code field drawn as separate boxes. Underneath it is a single numeric input, so
 * typing, pasting, backspace and SMS/email autofill all behave like a normal text field.
 */
export function CodeInput({
  id,
  value,
  onChange,
  length = 6,
  required,
  disabled,
  autoFocus,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  length?: number;
  required?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const active = Math.min(value.length, length - 1);

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={length}
        required={required}
        disabled={disabled}
        autoFocus={autoFocus}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, length))}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="absolute inset-0 z-10 size-full cursor-text opacity-0 type-body disabled:cursor-not-allowed"
      />
      <div aria-hidden className="flex gap-2 sm:gap-2.5">
        {Array.from({ length }, (_, i) => {
          const digit = value[i];
          const current = focused && i === active;
          return (
            <div
              key={i}
              className={cn(
                "flex h-13 min-w-0 flex-1 items-center justify-center rounded-xl border bg-card type-h2 text-fg-heading shadow-card transition-[border-color,box-shadow]",
                current
                  ? "border-brand ring-4 ring-brand/10"
                  : digit
                    ? "border-fg-caption/40"
                    : "border-input",
                disabled && "bg-surface-2 opacity-70",
              )}
            >
              {digit ??
                (current && <span className="h-6 w-px animate-pulse rounded-full bg-fg-heading" />)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
