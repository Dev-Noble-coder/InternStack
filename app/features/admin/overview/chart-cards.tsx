"use client";

import Link from "next/link";
import { AlertTriangle, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { AwaitingData, ColumnChart, Gauge } from "@/app/components/charts";
import { Badge } from "@/app/components/ui/badge";
import { Skeleton } from "@/app/components/ui/misc";
import type { AdminOverviewMetrics, MetricsRange, PipelineMetrics, TrendValue } from "@/app/types/metrics";
import { DotRow, Panel } from "@/app/features/admin/overview/panel";
import { RANGE_LABEL, bucketSeries, trendOf } from "@/app/features/admin/overview/metrics";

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
          <p className="type-caption text-fg-caption">
            Placements here are counted on the day they were confirmed; the pipeline and placement rate count
            them by the day the student applied, so totals can differ near the start of the range.
          </p>
        </div>
      )}
    </Panel>
  );
}

/**
 * Placement rate from the API: placement confirmed ÷ (accepted + placement confirmed) — of the
 * offers made, how many became confirmed placements. Null when no offers were made in the range.
 */
export function PlacementRateCard({
  pipeline,
  isLoading,
}: {
  pipeline: PipelineMetrics | null | undefined;
  isLoading: boolean;
}) {
  const apps = pipeline?.applications ?? {};
  const placed = apps["placement confirmed"] ?? 0;
  const offers = (apps.accepted ?? 0) + placed;
  const rate = pipeline?.placementRate;
  const anomalies = pipeline?.placementAnomalies ?? 0;
  const anomalyIds = pipeline?.placementAnomalyIds ?? [];
  return (
    <Panel title="Placement rate" description="Offers in this period that became confirmed placements">
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="mx-auto h-28 w-52 rounded-t-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
      ) : !pipeline ? (
        <AwaitingData title="Placement rate is on the way" endpoint="GET /api/admin/metrics/pipeline" />
      ) : (
        <div className="flex h-full flex-col">
          <div className="pt-2">
            {rate === null || rate === undefined ? (
              <div className="flex h-32 flex-col items-center justify-center text-center">
                <p className="type-stat-lg text-fg-heading">—</p>
                <p className="mt-1 type-caption text-fg-caption">No offers made in this period yet</p>
              </div>
            ) : (
              <Gauge
                value={rate * 100}
                tone="amber"
                size={210}
                label={`${placed.toLocaleString()} of ${offers.toLocaleString()} offers placed`}
              />
            )}
          </div>
          <ul className="mt-5 divide-y divide-line border-t border-line">
            <DotRow dot="bg-success-500" label="Accepted, awaiting confirmation" value={(apps.accepted ?? 0).toLocaleString()} />
            <DotRow dot="bg-amber" label="Placement confirmed" value={placed.toLocaleString()} />
            <DotRow dot="bg-error-500" label="Rejected" value={(apps.rejected ?? 0).toLocaleString()} />
          </ul>
          {anomalies > 0 && (
            <div className="mt-3 flex items-start gap-2 rounded-lg bg-warning-100 px-3 py-2 type-caption text-warning-700">
              <AlertTriangle className="mt-px size-3.5 shrink-0" />
              <p className="min-w-0 flex-1">
                {anomalies === 1
                  ? "1 confirmed placement has a status other than accepted, so it isn't counted here."
                  : `${anomalies.toLocaleString()} confirmed placements have a status other than accepted, so they aren't counted here.`}
                {anomalyIds.length > 0 && (
                  <>
                    {" "}
                    <Link
                      href={`/admin/applications?anomalies=${anomalyIds.join(",")}`}
                      className="type-caption-medium underline underline-offset-2 hover:no-underline"
                    >
                      Review {anomalyIds.length === 1 ? "it" : anomalyIds.length < anomalies ? `the first ${anomalyIds.length}` : "them"}
                    </Link>
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      )}
    </Panel>
  );
}
