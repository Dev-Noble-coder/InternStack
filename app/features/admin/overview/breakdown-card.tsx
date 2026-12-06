"use client";

import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { AwaitingData } from "@/app/components/charts";
import { EmptyState } from "@/app/components/empty-state";
import { Skeleton } from "@/app/components/ui/misc";
import { cn } from "@/app/lib/utils";
import type { BreakdownRow } from "@/app/types/metrics";
import { Panel } from "@/app/features/admin/overview/panel";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Applications (and placements) by listing location — the API's top 8, with the rest summed into
 * "Other". Location only for now: category waits for listings to have required categories, and
 * institution for the managed institution list.
 */
export function LocationBreakdownCard({
  rows,
  isLoading,
  rangeLabel,
  className,
}: {
  rows: BreakdownRow[] | null | undefined;
  isLoading: boolean;
  rangeLabel: string;
  className?: string;
}) {
  const max = Math.max(1, ...(rows ?? []).map((r) => r.applications));
  return (
    <Panel title="Applications by location" description={`Where students applied, ${rangeLabel}`} className={className}>
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </div>
      ) : !rows ? (
        <AwaitingData title="Location breakdown is on the way" endpoint="GET /api/admin/metrics/breakdown?by=location" />
      ) : rows.length === 0 ? (
        <EmptyState icon={<MapPin />} title="No applications yet" description="Nothing to break down in this period." className="py-8" />
      ) : (
        <ul className="grid gap-x-10 gap-y-4 md:grid-cols-2">
          {rows.map((row, i) => {
            const other = row.key === "Other";
            return (
              <li key={row.key} className="min-w-0">
                <div className="flex items-baseline justify-between gap-3">
                  <span className={cn("flex min-w-0 items-center gap-1.5 type-body-sm", other ? "text-fg-caption" : "text-fg-body")}>
                    <MapPin className="size-3.5 shrink-0 text-fg-caption" />
                    <span className="truncate">{row.key}</span>
                  </span>
                  <span className="flex shrink-0 items-baseline gap-2 tabular-nums">
                    <span className="type-body-sm-semibold text-fg-heading">{row.applications.toLocaleString()}</span>
                    <span className="type-caption text-fg-caption">{row.placements.toLocaleString()} placed</span>
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-surface-2">
                  <motion.div
                    className={cn("h-full rounded-full", other ? "bg-divider" : "bg-brand")}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${Math.max((row.applications / max) * 100, row.applications > 0 ? 2 : 0)}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: i * 0.05, ease }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
