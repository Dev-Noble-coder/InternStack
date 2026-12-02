"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/app/lib/utils";

/** A dashboard page's title row: eyebrow, title, description, and actions on the right. */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <motion.header
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className={cn("flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}
    >
      <div className="min-w-0">
        {eyebrow && <p className="mb-2 type-label text-amber-700">{eyebrow}</p>}
        <h1 className="type-h1 text-fg-heading">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl type-body-sm text-fg-caption">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </motion.header>
  );
}

/** A filter/search row above a list. */
export function Toolbar({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-center", className)}>{children}</div>
  );
}
