import * as React from "react";
import { cn } from "@/app/lib/utils";

/** A form field: label, the control, then a hint or an error. */
function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  className,
  children,
}: {
  label?: React.ReactNode;
  htmlFor?: string;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div data-slot="field" className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <Label htmlFor={htmlFor}>
          {label}
          {required && (
            <span aria-hidden className="text-error-500">
              *
            </span>
          )}
        </Label>
      )}
      {children}
      {error ? (
        <p role="alert" className="type-caption-medium text-error-500">
          {error}
        </p>
      ) : hint ? (
        <p className="type-caption text-fg-caption">{hint}</p>
      ) : null}
    </div>
  );
}

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn("flex items-center gap-1 type-body-sm-medium text-fg-heading", className)}
      {...props}
    />
  );
}

export { Field, Label };
