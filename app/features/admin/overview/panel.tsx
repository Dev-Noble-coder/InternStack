import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/app/lib/utils";
import { Skeleton } from "@/app/components/ui/misc";

/** A dashboard card: hairline border, title row with an optional link or control on the right. */
export function Panel({
  title,
  description,
  href,
  hrefLabel = "View all",
  action,
  className,
  bodyClassName,
  flush = false,
  children,
}: {
  title: ReactNode;
  description?: ReactNode;
  href?: string;
  hrefLabel?: string;
  action?: ReactNode;
  className?: string;
  bodyClassName?: string;
  /** Body without padding (lists that run edge to edge). */
  flush?: boolean;
  children: ReactNode;
}) {
  return (
    <section className={cn("flex min-w-0 flex-col rounded-2xl border border-line bg-card", className)}>
      <header className="flex items-start justify-between gap-3 px-4 pt-4 sm:px-5 sm:pt-5">
        <div className="min-w-0">
          <h2 className="truncate type-h4 text-fg-heading">{title}</h2>
          {description && <p className="mt-0.5 type-caption text-fg-caption">{description}</p>}
        </div>
        {action}
        {href && <PanelLink href={href}>{hrefLabel}</PanelLink>}
      </header>
      <div className={cn("flex-1", flush ? "mt-3" : "p-4 sm:p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

/** The quiet "View all ↗" link in a panel's corner. */
export function PanelLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="-mr-1 inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 type-caption-medium text-fg-body transition-colors hover:bg-surface-2 hover:text-fg-heading focus-visible:ring-2 focus-visible:ring-brand/20 focus-visible:outline-none"
    >
      {children}
      <ArrowUpRight className="size-3.5" />
    </Link>
  );
}

/** Rows of avatar + two lines while a list loads. */
export function ListSkeleton({ rows = 4, avatar = true }: { rows?: number; avatar?: boolean }) {
  return (
    <ul className="divide-y divide-line">
      {Array.from({ length: rows }).map((_, i) => (
        <li key={i} className="flex items-center gap-3 px-4 py-3 sm:px-5">
          {avatar && <Skeleton className="size-8 rounded-full" />}
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3 w-2/3" />
          </div>
          <Skeleton className="h-5 w-14 rounded-full" />
        </li>
      ))}
    </ul>
  );
}

/** A label/value line with a colored dot, used under the gauge and in small breakdowns. */
export function DotRow({
  dot,
  label,
  value,
  hint,
}: {
  dot: string;
  label: ReactNode;
  value: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <li className="flex items-center gap-2.5 py-2">
      <span className={cn("size-2 shrink-0 rounded-full", dot)} />
      <span className="min-w-0 flex-1 truncate type-body-sm text-fg-body">{label}</span>
      {hint && <span className="type-caption text-fg-caption">{hint}</span>}
      <span className="type-body-sm-semibold text-fg-heading tabular-nums">{value}</span>
    </li>
  );
}
