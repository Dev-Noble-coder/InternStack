import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/app/lib/utils";
import { Button } from "@/app/components/ui/button";

/** What a list or section shows when it has nothing in it. */
export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description?: ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  /** A custom action, e.g. a Link styled as a button. */
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center px-6 py-12 text-center",
        className,
      )}
    >
      <div className="mb-4 flex size-12 items-center justify-center rounded-2xl bg-surface-2 text-fg-caption ring-1 ring-line [&_svg]:size-5">
        {icon ?? <Inbox />}
      </div>
      <p className="type-h4 text-fg-heading">{title}</p>
      {description && <p className="mt-1 max-w-sm type-body-sm text-fg-caption">{description}</p>}
      {action ??
        (actionLabel && onAction && (
          <Button variant="outline" size="sm" className="mt-5" onClick={onAction}>
            {actionLabel}
          </Button>
        ))}
    </div>
  );
}
