"use client";

import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/app/lib/utils";
import { Sparkline } from "@/app/components/charts";

const accents = {
  brand: "bg-brand-50 text-brand",
  amber: "bg-amber-50 text-amber-700",
  blue: "bg-info-100 text-info-500",
  emerald: "bg-success-100 text-success-500",
  purple: "bg-purple-100 text-purple-500",
  rose: "bg-error-100 text-error-500",
} as const;

/** The dashboards' row of headline numbers: two across on phones, four on wide screens. */
export function StatGrid({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4", className)}>{children}</div>;
}

/**
 * A headline number with its label and icon; clickable when `onClick` is set. `featured`
 * fills it navy (use once per row, for the number that matters most). `spark` draws a small
 * trend line under the value.
 */
export function StatCard({
  title,
  value,
  icon,
  subtitle,
  trend,
  accentColor = "brand",
  featured = false,
  spark,
  onClick,
  index = 0,
}: {
  title: string;
  value: ReactNode;
  icon: ReactNode;
  subtitle?: string;
  trend?: { value: string; isPositive?: boolean };
  accentColor?: keyof typeof accents;
  featured?: boolean;
  spark?: number[];
  onClick?: () => void;
  /** Position in its row, to stagger the entrance. */
  index?: number;
}) {
  const Tag = onClick ? motion.button : motion.div;
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "group relative flex min-w-0 flex-col gap-4 overflow-hidden rounded-2xl border p-4 text-left sm:p-5",
        featured ? "border-brand bg-brand text-white" : "border-line bg-card",
        onClick &&
          "cursor-pointer transition-[translate,border-color] duration-300 hover:-translate-y-0.5 focus-visible:ring-4 focus-visible:ring-brand/10 focus-visible:outline-none",
        onClick && !featured && "hover:border-divider",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className={cn("min-w-0 truncate type-body-sm-medium", featured ? "text-white/75" : "text-fg-body")}>{title}</p>
        <span
          className={cn(
            "flex size-9 shrink-0 items-center justify-center rounded-full [&_svg]:size-4",
            featured ? "bg-white/10 text-amber" : accents[accentColor],
          )}
        >
          {icon}
        </span>
      </div>
      <div className="min-w-0">
        <p className={cn("truncate type-stat", featured ? "text-white" : "text-fg-heading")}>{value}</p>
        <div className="mt-1.5 flex min-w-0 items-center gap-2">
          {trend && (
            <span
              className={cn(
                "inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 type-caption-medium",
                featured
                  ? "bg-white/10 text-white"
                  : trend.isPositive === false
                    ? "bg-error-100 text-error-700"
                    : "bg-success-100 text-success-700",
              )}
            >
              {trend.isPositive === false ? <ArrowDownRight className="size-3" /> : <ArrowUpRight className="size-3" />}
              {trend.value}
            </span>
          )}
          {subtitle && (
            <span className={cn("truncate type-caption", featured ? "text-white/60" : "text-fg-caption")}>{subtitle}</span>
          )}
        </div>
      </div>
      {spark && spark.length > 1 && <Sparkline values={spark} tone={featured ? "amber" : "brand"} className="-mb-1" />}
    </Tag>
  );
}
