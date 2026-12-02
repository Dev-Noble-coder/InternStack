import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/app/lib/utils";
import { controlClass } from "@/app/components/ui/input";

export type SelectOption = { value: string; label: string };

type SelectProps = Omit<React.ComponentProps<"select">, "children"> & {
  /** Options as `{ value, label }` or plain strings (value = label). */
  options: (SelectOption | string)[];
  /** A first, empty option, e.g. "All statuses". */
  placeholder?: string;
};

/** A native select styled like the other controls — reliable on phones and with forms. */
function Select({ className, options, placeholder, ...props }: SelectProps) {
  return (
    <div className="relative">
      <select
        data-slot="select"
        className={cn(controlClass, "h-11 cursor-pointer appearance-none pr-10", className)}
        {...props}
      >
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {options.map((option) => {
          const { value, label } = typeof option === "string" ? { value: option, label: option } : option;
          return (
            <option key={value} value={value}>
              {label}
            </option>
          );
        })}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-fg-caption"
      />
    </div>
  );
}

export { Select };
