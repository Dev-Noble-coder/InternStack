import { Loader2 } from "lucide-react";
import { cn } from "@/app/lib/utils";

export function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2
      role="status"
      aria-label="Loading"
      data-slot="spinner"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  );
}

/** A centered spinner with an optional caption, for a section or page that is loading. */
export function LoadingBlock({ label, className }: { label?: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex min-h-48 flex-col items-center justify-center gap-3 text-fg-caption",
        className,
      )}
    >
      <Spinner className="size-6 text-brand" />
      {label && <p className="type-body-sm">{label}</p>}
    </div>
  );
}
