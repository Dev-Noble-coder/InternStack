"use client";

import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { AwaitingData, ColumnChart, Gauge } from "@/app/components/charts";
import { Badge } from "@/app/components/ui/badge";
import { Skeleton } from "@/app/components/ui/misc";
import type { AdminOverviewMetrics, MetricsRange, PipelineMetrics, TrendValue } from "@/app/types/metrics";
import { DotRow, Panel } from "@/app/features/admin/overview/panel";
import { RANGE_LABEL, bucketSeries, percent, trendOf } from "@/app/features/admin/overview/metrics";

function TrendBadge({ total }: { total?: TrendValue | null }) {
  const trend = trendOf(total);
  if (!trend) return null;
  return (
    <Badge tone={trend.isPositive ? "success" : "error"} className="gap-0.5 px-1.5">
      {trend.isPositive ? <ArrowUpRight /> : <ArrowDownRight />}
      {trend.value}
    </Badge>
  );
}

function MiniFigure({ label, total }: { label: string; total: TrendValue }) {
  return (
    <div className="min-w-0">
      <p className="truncate type-caption text-fg-caption">{label}</p>
      <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
        <span className="type-body-sm-semibold text-fg-heading tabular-nums">{total.value.toLocaleString()}</span>
        <TrendBadge total={total} />
      </div>
    </div>
  );
}

/** Applications per day/bucket over the selected range, with the headline totals above. */
export function ApplicationsChartCard({
  range,
  overview,
  isLoading,
}: {
  range: MetricsRange;
  overview: AdminOverviewMetrics | null | undefined;
  isLoading: boolean;
}) {
  const columns = overview ? bucketSeries(overview.series, range) : [];
  return (
    <Panel
      title="Applications"
      description={`New applications, ${RANGE_LABEL[range]}`}
      href="/admin/applications"
      className="lg:col-span-2"
    >
      {isLoading ? (
        <div className="space-y-5">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-52 w-full rounded-xl" />
        </div>
      ) : !overview ? (
        <AwaitingData title="Applications trend is on the way" endpoint="GET /api/admin/metrics/overview" className="min-h-60" />
      ) : (
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-baseline gap-2">
              <span className="type-stat text-fg-heading tabular-nums">
                {overview.totals.applications.value.toLocaleString()}
              </span>
              <TrendBadge total={overview.totals.applications} />
            </div>
            <div className="grid grid-cols-3 gap-4 sm:flex sm:gap-6">
              <MiniFigure label="Sign-ups" total={overview.totals.signups} />
              <MiniFigure label="Placements" total={overview.totals.placements} />
              <MiniFigure label="New listings" total={overview.totals.newListings} />
            </div>
          </div>
          {columns.length === 0 ? (
            <AwaitingData title="No applications in this range" className="min-h-52" />
          ) : (
            <ColumnChart data={columns} height={220} />
          )}
        </div>
      )}
    </Panel>
  );
}

/** Placement rate = placement confirmed ÷ all applications, from the live status counts. */
export function PlacementRateCard({
  pipeline,
  isLoading,
}: {
  pipeline: PipelineMetrics | undefined;
  isLoading: boolean;
}) {
  const apps = pipeline?.applications ?? {};
  const total = Object.values(apps).reduce((s, n) => s + n, 0);
  const placed = apps["placement confirmed"] ?? 0;
  const rate = percent(placed, total);
  return (
    <Panel title="Placement rate" description="Confirmed placements across all applications">
      {isLoading || !pipeline ? (
        <div className="space-y-4">
          <Skeleton className="mx-auto h-28 w-52 rounded-t-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
      ) : (
        <div className="flex h-full flex-col">
          <div className="pt-2">
            <Gauge value={rate} tone="amber" size={210} label={`${placed.toLocaleString()} of ${total.toLocaleString()} placed`} />
          </div>
          <ul className="mt-5 divide-y divide-line border-t border-line">
            <DotRow dot="bg-success-500" label="Accepted" value={(apps.accepted ?? 0).toLocaleString()} />
            <DotRow dot="bg-amber" label="Placement confirmed" value={placed.toLocaleString()} />
            <DotRow dot="bg-error-500" label="Rejected" value={(apps.rejected ?? 0).toLocaleString()} />
          </ul>
        </div>
      )}
    </Panel>
  );
}
