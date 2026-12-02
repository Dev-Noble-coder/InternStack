"use client";

import Link from "next/link";
import { Bell, CalendarClock, CheckSquare } from "lucide-react";
import type { Listing } from "@/app/types/listing";
import type { Notification } from "@/app/types/notification";
import type { StudentMetrics } from "@/app/types/metrics";
import { cn } from "@/app/lib/utils";
import { Badge, type BadgeTone } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Skeleton } from "@/app/components/ui/misc";
import { EmptyState } from "@/app/components/empty-state";
import { AwaitingData, ColumnChart, SegmentBar, type Segment } from "@/app/components/charts";
import { CompanyLogo } from "@/app/features/student/company-logo";
import { listingCompany } from "@/app/features/student/listing-card";
import { Panel, daysUntil, shortDate, timeAgo } from "@/app/features/student/overview/panel";

/* ------------------------------------------------------------------------------------------ */
/* Applications by status                                                                      */
/* ------------------------------------------------------------------------------------------ */

const STATUS_SEGMENTS: { key: string; label: string; className: string }[] = [
  { key: "applied", label: "Applied", className: "bg-info-500" },
  { key: "reviewed", label: "Under review", className: "bg-purple-500" },
  { key: "accepted", label: "Accepted", className: "bg-success-500" },
  { key: "placement confirmed", label: "Placed", className: "bg-amber" },
  { key: "rejected", label: "Rejected", className: "bg-error-500" },
  { key: "withdrawn", label: "Withdrawn", className: "bg-divider" },
];

export function ApplicationsBreakdown({
  byStatus,
  total,
  loading,
  responseRate,
  className,
}: {
  byStatus: Record<string, number>;
  total: number;
  loading: boolean;
  /** 0–1, from `/api/student/metrics` once it exists. */
  responseRate?: number | null;
  className?: string;
}) {
  const segments: Segment[] = STATUS_SEGMENTS.map((s) => ({ ...s, value: byStatus[s.key] ?? 0 }));
  const counted = segments.reduce((sum, s) => sum + s.value, 0);
  const inPlay = (byStatus.applied ?? 0) + (byStatus.reviewed ?? 0);
  const wins = (byStatus.accepted ?? 0) + (byStatus["placement confirmed"] ?? 0);

  return (
    <Panel title="Your applications" description="Where every application stands" href="/dashboard/applications" hrefLabel="Track all" className={className}>
      {loading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-10 w-24" />
          <Skeleton className="h-3 w-full rounded-full" />
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-4" />
            ))}
          </div>
        </div>
      ) : counted === 0 ? (
        <EmptyState
          className="py-6"
          icon={<CheckSquare />}
          title="No applications yet"
          description="Apply to a suggested opening and track its progress here."
          action={
            <Button size="sm" className="mt-5" asChild>
              <Link href="/dashboard/listings">Find internships</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="mb-5 grid grid-cols-3 divide-x divide-line">
            <Figure label="Total" value={total} />
            <Figure label="In review" value={inPlay} className="pl-4" />
            <Figure
              label={responseRate != null ? "Response rate" : "Accepted"}
              value={responseRate != null ? `${Math.round(responseRate * 100)}%` : wins}
              className="pl-4"
            />
          </div>
          <SegmentBar segments={segments} className="mt-auto" />
        </>
      )}
    </Panel>
  );
}

function Figure({ label, value, className }: { label: string; value: number | string; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="type-stat text-fg-heading">{value}</p>
      <p className="mt-0.5 truncate type-caption text-fg-caption">{label}</p>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Weekly activity                                                                             */
/* ------------------------------------------------------------------------------------------ */

export function WeeklyActivity({
  activity,
  loading,
  className,
}: {
  activity?: StudentMetrics["activity"] | null;
  loading: boolean;
  className?: string;
}) {
  const weeks = (activity ?? []).slice(-8);
  const applied = weeks.reduce((s, w) => s + w.applications, 0);
  const responses = weeks.reduce((s, w) => s + w.responses, 0);
  const columns = weeks.map((w, i) => ({
    label: shortDate(w.week),
    value: w.applications,
    highlight: i === weeks.length - 1,
  }));

  return (
    <Panel
      title="Weekly activity"
      description="Applications sent over the last 8 weeks"
      className={className}
      aside={
        weeks.length > 0 ? (
          <div className="flex shrink-0 items-center gap-4">
            <Legend label="Sent" value={applied} />
            <Legend label="Responses" value={responses} />
          </div>
        ) : null
      }
    >
      {loading ? (
        <Skeleton className="h-50 w-full" />
      ) : weeks.length === 0 ? (
        <AwaitingData title="Your weekly activity will appear here soon" className="flex-1" />
      ) : (
        <ColumnChart data={columns} height={210} format={(v) => `${v} sent`} className="mt-auto" />
      )}
    </Panel>
  );
}

function Legend({ label, value }: { label: string; value: number }) {
  return (
    <span className="hidden items-center gap-1.5 type-caption text-fg-caption sm:inline-flex">
      {label}
      <span className="type-caption-medium text-fg-heading">{value}</span>
    </span>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Closing soon                                                                                */
/* ------------------------------------------------------------------------------------------ */

function deadlineTone(days: number): BadgeTone {
  if (days <= 3) return "error";
  if (days <= 7) return "warning";
  return "neutral";
}

export function ClosingSoon({
  listings,
  loading,
  now,
  className,
}: {
  listings: Listing[];
  loading: boolean;
  now: number;
  className?: string;
}) {
  const upcoming = listings
    .filter((l) => l.applicationDeadline && daysUntil(l.applicationDeadline, now) >= 0)
    .sort((a, b) => new Date(a.applicationDeadline!).getTime() - new Date(b.applicationDeadline!).getTime())
    .slice(0, 5);

  return (
    <Panel title="Closing soon" description="Deadlines on your suggested openings" href="/dashboard/listings" hrefLabel="All openings" className={className}>
      {loading ? (
        <RowSkeletons />
      ) : upcoming.length === 0 ? (
        <EmptyState className="py-6" icon={<CalendarClock />} title="No deadlines coming up" description="Your suggested openings accept applications on a rolling basis." />
      ) : (
        <ul className="-my-2 divide-y divide-line">
          {upcoming.map((listing) => {
            const company = listingCompany(listing);
            const days = daysUntil(listing.applicationDeadline!, now);
            return (
              <li key={listing._id}>
                <Link
                  href="/dashboard/listings"
                  className="-mx-2 flex min-w-0 items-center gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-surface focus-visible:ring-4 focus-visible:ring-brand/10 focus-visible:outline-none"
                >
                  <CompanyLogo name={company.name} logo={company.logo} className="size-9 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate type-body-sm-semibold text-fg-heading">{listing.title}</p>
                    <p className="truncate type-caption text-fg-caption">
                      {company.name} · {shortDate(listing.applicationDeadline!)}
                    </p>
                  </div>
                  <Badge tone={deadlineTone(days)}>{days === 0 ? "Today" : days === 1 ? "1 day" : `${days} days`}</Badge>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Latest notifications                                                                        */
/* ------------------------------------------------------------------------------------------ */

export function LatestNotifications({
  items,
  unread,
  loading,
  now,
  className,
}: {
  items: Notification[];
  unread: number;
  loading: boolean;
  now: number;
  className?: string;
}) {
  return (
    <Panel
      title="Latest notifications"
      description={unread > 0 ? `${unread} unread` : "You're all caught up"}
      href="/dashboard/notifications"
      hrefLabel="Inbox"
      className={className}
    >
      {loading ? (
        <RowSkeletons />
      ) : items.length === 0 ? (
        <EmptyState className="py-6" icon={<Bell />} title="No notifications yet" description="Review verdicts and placement news will show up here." />
      ) : (
        <ul className="-my-2 divide-y divide-line">
          {items.map((n) => (
            <li key={n._id}>
              <Link
                href="/dashboard/notifications"
                className="-mx-2 flex min-w-0 items-start gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-surface focus-visible:ring-4 focus-visible:ring-brand/10 focus-visible:outline-none"
              >
                <span className="flex h-5 w-2 shrink-0 items-center justify-center">
                  <span className={cn("size-2 rounded-full", n.isRead ? "bg-transparent" : "bg-amber")} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className={cn("truncate type-body-sm-semibold", n.isRead ? "text-fg-body" : "text-fg-heading")}>{n.title}</p>
                    <span className="shrink-0 type-caption text-fg-caption">{timeAgo(n.createdAt, now)}</span>
                  </div>
                  <p className="mt-0.5 line-clamp-2 type-caption text-fg-caption">{n.message}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function RowSkeletons() {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}
