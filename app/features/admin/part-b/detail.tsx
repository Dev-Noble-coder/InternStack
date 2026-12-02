import type { ReactNode } from "react";
import { cn } from "@/app/lib/utils";

/** A titled block inside a detail modal. */
export function DetailSection({
  title,
  action,
  className,
  children,
}: {
  title: string;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={cn("flex flex-col gap-3", className)}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="type-label text-fg-caption">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

/** Label/value pairs on an inset panel: one column on phones, two from `sm`. */
export function DetailGrid({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-1 gap-x-6 gap-y-4 rounded-2xl border border-line bg-surface p-4 sm:grid-cols-2",
        className,
      )}
    >
      {children}
    </dl>
  );
}

export function DetailItem({
  label,
  children,
  mono = false,
  className,
}: {
  label: string;
  children: ReactNode;
  mono?: boolean;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <dt className="type-caption text-fg-caption">{label}</dt>
      <dd className={cn("mt-0.5 break-words type-body-sm-medium text-fg-heading", mono && "font-mono")}>
        {children}
      </dd>
    </div>
  );
}
