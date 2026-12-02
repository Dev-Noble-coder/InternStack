import * as React from "react";
import { cn } from "@/app/lib/utils";

/** The shared look of every text control: input, textarea and select. 16px text on phones stops iOS zooming in on focus. */
export const controlClass =
  "w-full min-w-0 rounded-xl border border-input bg-card px-3.5 type-body text-fg-heading sm:type-body-sm shadow-[0_1px_2px_rgb(20_26_51/0.04)] outline-none transition-[border-color,box-shadow] placeholder:text-fg-caption hover:border-fg-caption/50 focus-visible:border-brand focus-visible:ring-4 focus-visible:ring-brand/10 disabled:cursor-not-allowed disabled:bg-surface-2 disabled:opacity-70 aria-invalid:border-error-500 aria-invalid:ring-error-500/10";

type InputProps = React.ComponentProps<"input"> & {
  /** An icon inside the field, on the left. */
  icon?: React.ReactNode;
  /** Something inside the field on the right, e.g. a show-password button. */
  trailing?: React.ReactNode;
};

function Input({ className, icon, trailing, type = "text", ...props }: InputProps) {
  const input = (
    <input
      type={type}
      data-slot="input"
      className={cn(
        controlClass,
        "h-11 file:mr-3 file:border-0 file:bg-transparent file:type-body-sm-medium",
        icon && "pl-10",
        trailing && "pr-11",
        className,
      )}
      {...props}
    />
  );
  if (!icon && !trailing) return input;
  return (
    <div className="relative">
      {icon && (
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-fg-caption [&_svg]:size-4">
          {icon}
        </span>
      )}
      {input}
      {trailing && (
        <span className="absolute top-1/2 right-2 flex -translate-y-1/2 items-center">{trailing}</span>
      )}
    </div>
  );
}

export { Input, type InputProps };
