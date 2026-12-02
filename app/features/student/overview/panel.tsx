import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/app/lib/utils";
import { Card } from "@/app/components/ui/card";

/** A white overview card with a title row and an optional "see all" link. */
export function Panel({
  title,
  description,
  href,
  hrefLabel = "View all",
  aside,
  className,
  children,
}: {
  title: string;
  description?: ReactNode;
  href?: string;
  hrefLabel?: string;
  aside?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Card className={cn("flex min-w-0 flex-col p-5 shadow-none sm:p-6", className)}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="type-h4 text-fg-heading">{title}</h2>
          {description && <p className="mt-0.5 type-caption text-fg-caption">{description}</p>}
        </div>
        {aside}
        {href && (
          <Link
            href={href}
            aria-label={hrefLabel}
            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line px-2.5 py-1 type-caption-medium text-fg-body transition-colors hover:border-divider hover:bg-surface-2 hover:text-fg-heading focus-visible:ring-4 focus-visible:ring-brand/10 focus-visible:outline-none"
          >
            <span className="hidden sm:inline">{hrefLabel}</span>
            <ArrowUpRight className="size-3.5" />
          </Link>
        )}
      </div>
      <div className="mt-5 flex min-h-0 flex-1 flex-col">{children}</div>
    </Card>
  );
}

/** Whole days from `now` until `date` (negative when it has passed). */
export function daysUntil(date: string | Date, now: number) {
  const target = new Date(date);
  const startOfTarget = new Date(target.getFullYear(), target.getMonth(), target.getDate()).getTime();
  const today = new Date(now);
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  return Math.round((startOfTarget - startOfToday) / 86_400_000);
}

export function shortDate(date: string | Date, withYear = false) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
  });
}

export function timeAgo(date: string, now: number) {
  const s = Math.max(0, Math.round((now - new Date(date).getTime()) / 1000));
  if (s < 60) return "Just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d}d ago`;
  return shortDate(date);
}
