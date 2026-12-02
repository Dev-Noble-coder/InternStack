import * as React from "react";
import { cn } from "@/app/lib/utils";

/** A grey placeholder block that pulses while content loads. */
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("animate-pulse rounded-lg bg-surface-2", className)} {...props} />;
}

/** A thin progress track. `tone` picks the fill. */
export function Progress({
  value,
  className,
  tone = "brand",
}: {
  value: number;
  className?: string;
  tone?: "brand" | "amber" | "success" | "warning" | "error";
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("h-2 w-full overflow-hidden rounded-full bg-surface-2", className)}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700 ease-out",
          tone === "brand" && "bg-brand",
          tone === "amber" && "bg-amber",
          tone === "success" && "bg-success-500",
          tone === "warning" && "bg-warning-500",
          tone === "error" && "bg-error-500",
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

/** Initials (or a picture) in a circle. */
export function Avatar({
  name,
  src,
  className,
}: {
  name: string;
  src?: string | null;
  className?: string;
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
  return (
    <span
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-50 type-caption-medium text-brand ring-1 ring-line",
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        initials || "?"
      )}
    </span>
  );
}

export function Separator({ className, vertical = false }: { className?: string; vertical?: boolean }) {
  return (
    <div
      role="separator"
      className={cn(vertical ? "h-full w-px bg-line" : "h-px w-full bg-line", className)}
    />
  );
}
