import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/app/lib/utils";
import { Spinner } from "@/app/components/ui/spinner";

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-transparent type-button outline-none select-none transition-[background-color,border-color,color,box-shadow,translate] duration-200 focus-visible:ring-4 focus-visible:ring-ring/15 focus-visible:border-ring active:not-disabled:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-busy:disabled:opacity-100 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_rgb(255_255_255/0.12),0_1px_2px_rgb(20_26_51/0.2)] hover:bg-brand-hover active:bg-brand-pressed",
        accent:
          "bg-amber text-fg-heading shadow-[inset_0_1px_0_rgb(255_255_255/0.35),0_1px_2px_rgb(143_94_0/0.25)] hover:bg-amber-hover",
        outline:
          "border-divider bg-card text-fg-heading shadow-[0_1px_2px_rgb(20_26_51/0.05)] hover:bg-surface-2 aria-expanded:bg-surface-2",
        secondary: "bg-brand-50 text-brand hover:bg-brand-100",
        ghost: "text-fg-body hover:bg-surface-2 hover:text-fg-heading aria-expanded:bg-surface-2",
        destructive: "bg-error-500 text-white hover:bg-error-700",
        "destructive-soft": "bg-error-100 text-error-700 hover:bg-error-500 hover:text-white",
        link: "h-auto! rounded-md px-0! text-brand underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4",
        sm: "h-8 gap-1.5 rounded-lg px-3 type-caption-medium [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 px-6",
        icon: "size-10",
        "icon-sm": "size-8 rounded-lg",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Disables the button and shows a spinner; the label stays. */
    loading?: boolean;
  };

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return (
    <Comp
      data-slot="button"
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {loading && <Spinner />}
          {children}
        </>
      )}
    </Comp>
  );
}

export { Button, buttonVariants, type ButtonProps };
