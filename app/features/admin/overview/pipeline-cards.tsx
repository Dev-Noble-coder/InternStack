"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { AlarmClock, ArrowRight, Info } from "lucide-react";
import { AwaitingData, SegmentBar, type Segment } from "@/app/components/charts";
import { Button } from "@/app/components/ui/button";
import { Skeleton } from "@/app/components/ui/misc";
import { cn } from "@/app/lib/utils";
import type { HoursSummary, PipelineMetrics, ReviewSpeedMetrics } from "@/app/types/metrics";
import { Panel } from "@/app/features/admin/overview/panel";
import { formatHours, percent } from "@/app/features/admin/overview/metrics";

const ease = [0.22, 1, 0.36, 1] as const;

function RowsSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="flex justify-between">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3.5 w-12" />
          </div>
          <Skeleton className="h-2.5 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

function FunnelRow({
  label,
  value,
  total,
  bar,
  muted = false,
  index,
}: {
  label: string;
  value: number;
  total: number;
  bar: string;
  muted?: boolean;
  index: number;
}) {
  const share = percent(value, total);
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3">
        <span className={cn("truncate type-body-sm", muted ? "text-fg-caption" : "text-fg-body")}>{label}</span>
        <span className="flex shrink-0 items-baseline gap-2">
          <span className={cn("type-body-sm-semibold tabular-nums", muted ? "text-fg-body" : "text-fg-heading")}>
            {value.toLocaleString()}
          </span>
          <span className="w-11 text-right type-caption text-fg-caption tabular-nums">{share}%</span>
        </span>
      </div>
      <div className={cn("mt-1.5 w-full overflow-hidden rounded-full bg-surface-2", muted ? "h-1.5" : "h-2.5")}>
        <motion.div
          className={cn("h-full rounded-full", bar)}
          initial={{ width: 0 }}
          whileInView={{ width: `${Math.max(share, value > 0 ? 2 : 0)}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: index * 0.06, ease }}
        />
      </div>
    </li>
  );
}

/**
 * How far applications have got: each stage counts the applications that reached it
 * (e.g. "Reviewed" includes the ones accepted and placed since), as a share of all applications
 * in the range. The API's buckets are exclusive, so the stages are summed up the funnel here.
 */
export function PipelineFunnelCard({
  pipeline,
  isLoading,
}: {
  pipeline: PipelineMetrics | null | undefined;
  isLoading: boolean;
}) {
  const a = pipeline?.applications ?? {};
  const n = (k: string) => a[k] ?? 0;
  const total = Object.values(a).reduce((s, v) => s + v, 0);
  const placed = n("placement confirmed");
  const accepted = n("accepted") + placed;
  const reviewed = n("reviewed") + accepted;
  const stages = [
    { label: "Applied", value: total, bar: "bg-brand" },
    { label: "Reviewed", value: reviewed, bar: "bg-brand" },
    { label: "Accepted", value: accepted, bar: "bg-brand" },
    { label: "Placement confirmed", value: placed, bar: "bg-amber" },
  ];
  const exits = [
    { label: "Rejected", value: n("rejected"), bar: "bg-error-500" },
    { label: "Withdrawn", value: n("withdrawn"), bar: "bg-divider" },
  ];
  return (
    <Panel
      title="Application pipeline"
      description="Applications in this period, by the furthest stage reached"
      href="/admin/applications"
    >
      {isLoading ? (
        <RowsSkeleton rows={5} />
      ) : !pipeline ? (
        <AwaitingData title="Pipeline counts are on the way" endpoint="GET /api/admin/metrics/pipeline" />
      ) : (
        <div className="flex flex-col gap-4">
          <ul className="space-y-3.5">
            {stages.map((s, i) => (
              <FunnelRow key={s.label} {...s} total={total} index={i} />
            ))}
          </ul>
          <ul className="space-y-3 border-t border-dashed border-line pt-4">
            {exits.map((s, i) => (
              <FunnelRow key={s.label} {...s} total={total} muted index={stages.length + i} />
            ))}
          </ul>
        </div>
      )}
    </Panel>
  );
}

const SUBMISSION_SEGMENTS: Omit<Segment, "value">[] = [
  { key: "pending", label: "Pending", className: "bg-warning-500" },
  { key: "processing", label: "Processing", className: "bg-info-500" },
  { key: "reviewed", label: "Reviewed", className: "bg-purple-500" },
  { key: "failed", label: "Failed", className: "bg-error-500" },
  { key: "approved", label: "Approved", className: "bg-success-500" },
  { key: "rejected", label: "Rejected", className: "bg-divider" },
];

/** Internship leads by status, with how many still need a human. */
export function SubmissionQueueCard({
  pipeline,
  isLoading,
}: {
  pipeline: PipelineMetrics | null | undefined;
  isLoading: boolean;
}) {
  const s = pipeline?.submissions ?? {};
  const segments = SUBMISSION_SEGMENTS.map((seg) => ({ ...seg, value: s[seg.key] ?? 0 }));
  const open = ["pending", "processing", "reviewed", "failed"].reduce((sum, k) => sum + (s[k] ?? 0), 0);
  const total = segments.reduce((sum, seg) => sum + seg.value, 0);
  return (
    <Panel title="Submission queue" description="Leads submitted in this period">
      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-3 w-full rounded-full" />
          <Skeleton className="h-16 w-full" />
        </div>
      ) : !pipeline ? (
        <AwaitingData title="Queue counts are on the way" endpoint="GET /api/admin/metrics/pipeline" />
      ) : (
        <div className="flex h-full flex-col gap-5">
          <div className="flex items-baseline gap-2">
            <span className="type-stat text-fg-heading tabular-nums">{open.toLocaleString()}</span>
            <span className="type-body-sm text-fg-caption">
              need attention · {total.toLocaleString()} total
            </span>
          </div>
          <SegmentBar segments={segments} />
          <Button variant="outline" size="sm" className="mt-auto self-start" asChild>
            <Link href="/admin/submissions">
              Open queue <ArrowRight />
            </Link>
          </Button>
        </div>
      )}
    </Panel>
  );
}

function SpeedRow({ label, value }: { label: string; value: HoursSummary }) {
  return (
    <li className="flex items-center justify-between gap-3 py-3 first:pt-0">
      <span className="min-w-0 truncate type-body-sm text-fg-body">{label}</span>
      <span className="flex shrink-0 items-baseline gap-2">
        <span className="type-body-sm-semibold text-fg-heading tabular-nums">{formatHours(value.median)}</span>
        <span className="type-caption text-fg-caption tabular-nums">p90 {formatHours(value.p90)}</span>
      </span>
    </li>
  );
}

/** Median and p90 hours between pipeline steps. */
export function ReviewSpeedCard({
  speed,
  isLoading,
  className,
}: {
  speed: ReviewSpeedMetrics | null | undefined;
  isLoading: boolean;
  className?: string;
}) {
  return (
    <Panel title="Review speed" description="Median time between steps" className={className}>
      {isLoading ? (
        <RowsSkeleton rows={3} />
      ) : !speed ? (
        <AwaitingData title="Review timings are on the way" endpoint="GET /api/admin/metrics/review-speed" />
      ) : (
        <div className="flex h-full flex-col gap-4">
          <ul className="divide-y divide-line">
            <SpeedRow label="Application → review" value={speed.applicationToReviewHours} />
            <SpeedRow label="Review → decision" value={speed.reviewToDecisionHours} />
            <SpeedRow label="Lead → approval" value={speed.submissionToApprovalHours} />
          </ul>
          <div
            className={cn(
              "mt-auto flex items-center gap-3 rounded-xl px-3.5 py-3",
              speed.awaitingReviewOverSla > 0 ? "bg-warning-100" : "bg-success-100",
            )}
          >
            <AlarmClock
              className={cn("size-4 shrink-0", speed.awaitingReviewOverSla > 0 ? "text-warning-700" : "text-success-700")}
            />
            <p
              className={cn(
                "type-body-sm-medium",
                speed.awaitingReviewOverSla > 0 ? "text-warning-700" : "text-success-700",
              )}
            >
              {speed.awaitingReviewOverSla > 0
                ? `${speed.awaitingReviewOverSla.toLocaleString()} waiting over ${formatHours(speed.slaHours)} for review`
                : `Nothing waiting over ${formatHours(speed.slaHours)}`}
            </p>
          </div>
          {speed.missingResponseCount > 0 && (
            <p className="flex items-start gap-2 type-caption text-fg-caption">
              <Info className="mt-px size-3.5 shrink-0" />
              {speed.missingResponseCount === 1
                ? "1 decided application has no response time recorded, so it isn't in these timings."
                : `${speed.missingResponseCount.toLocaleString()} decided applications have no response time recorded, so they aren't in these timings.`}
            </p>
          )}
        </div>
      )}
    </Panel>
  );
}
