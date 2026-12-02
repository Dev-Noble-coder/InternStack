import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { cn } from "@/app/lib/utils";

/** A labelled group of radios or checkboxes (fieldset + legend), styled like `Field`. */
export function ChoiceGroup({
  legend,
  hint,
  required,
  children,
}: {
  legend: ReactNode;
  hint?: ReactNode;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <fieldset className="flex min-w-0 flex-col gap-2.5">
      <legend className="mb-2.5 flex items-center gap-1 type-body-sm-medium text-fg-heading">
        {legend}
        {required && (
          <span aria-hidden className="text-error-500">
            *
          </span>
        )}
      </legend>
      {hint && <p className="-mt-1.5 type-caption text-fg-caption">{hint}</p>}
      {children}
    </fieldset>
  );
}

/** Single choice as a row of pills. The native radios stay in the form for validation. */
export function RadioChips({
  name,
  options,
  value,
  onChange,
  required,
}: {
  name: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const checked = value === option;
        return (
          <label key={option} className="relative cursor-pointer has-disabled:cursor-not-allowed">
            <input
              type="radio"
              name={name}
              value={option}
              required={required}
              checked={checked}
              onChange={(e) => onChange(e.target.value)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex items-center gap-1.5 rounded-xl border px-3.5 py-2 type-body-sm-medium shadow-card transition-colors",
                "peer-focus-visible:ring-4 peer-focus-visible:ring-brand/10 peer-disabled:opacity-60",
                checked
                  ? "border-brand bg-brand-50 text-brand"
                  : "border-divider bg-card text-fg-body hover:border-fg-caption/50 hover:text-fg-heading",
              )}
            >
              {checked && <Check className="size-3.5" />}
              {option}
            </span>
          </label>
        );
      })}
    </div>
  );
}

/** Multiple choice as tappable tiles with a check box. */
export function CheckTiles({
  options,
  values,
  onToggle,
}: {
  options: string[];
  values: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      {options.map((option) => {
        const checked = values.includes(option);
        return (
          <label key={option} className="relative flex cursor-pointer has-disabled:cursor-not-allowed">
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onToggle(option)}
              className="peer sr-only"
            />
            <span
              className={cn(
                "flex w-full items-start gap-3 rounded-xl border p-3.5 shadow-card transition-colors",
                "peer-focus-visible:ring-4 peer-focus-visible:ring-brand/10 peer-disabled:opacity-60",
                checked
                  ? "border-brand bg-brand-50"
                  : "border-divider bg-card hover:border-fg-caption/50",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "mt-px flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                  checked ? "border-brand bg-brand text-white" : "border-divider bg-card",
                )}
              >
                {checked && <Check className="size-3.5" />}
              </span>
              <span className={cn("type-body-sm", checked ? "text-fg-heading" : "text-fg-body")}>
                {option}
              </span>
            </span>
          </label>
        );
      })}
    </div>
  );
}
