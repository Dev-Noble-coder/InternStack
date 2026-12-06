"use client";

import Link from "next/link";
import {
  Activity,
  Briefcase,
  Building2,
  CalendarClock,
  CheckSquare,
  FileCheck,
  Inbox,
  Mail,
  ShieldAlert,
  UserPlus,
  UserRound,
} from "lucide-react";
import { AwaitingData } from "@/app/components/charts";
import { EmptyState } from "@/app/components/empty-state";
import { StatusPill } from "@/app/components/status-pill";
import { Badge } from "@/app/components/ui/badge";
import { Avatar, Skeleton } from "@/app/components/ui/misc";
import { actionTone, logActor, logTime } from "@/app/features/admin/part-b/audit-log-parts";
import { daysUntilLagosDay, formatDate, fullName, lagosDeadlineLabel, timeAgo } from "@/app/lib/format";
import { cn } from "@/app/lib/utils";
import type { AuditLog } from "@/app/types/admin";
import type { User } from "@/app/types/auth";
import type { ExpiringListing, TopCompany } from "@/app/types/metrics";
import type { Application } from "@/app/types/student";
import { ListSkeleton, Panel } from "@/app/features/admin/overview/panel";
import { humanizeAction } from "@/app/features/admin/overview/metrics";
import { applicationBucket } from "@/app/lib/applications";

/* Recent applications ------------------------------------------------------------------------ */

function ApplicationRow({ application }: { application: Application }) {
  const student = typeof application.studentId === "object" ? application.studentId : null;
  const listing = typeof application.listingId === "object" ? application.listingId : null;
  const company = typeof application.companyId === "object" ? application.companyId : null;
  const name = fullName(student) || "Student";
  return (
    <li className="flex items-center gap-3 px-4 py-3 sm:px-5">
      <Avatar name={name} className="size-8" />
      <div className="min-w-0 flex-1">
        <p className="truncate type-body-sm-semibold text-fg-heading">{name}</p>
        <p className="truncate type-caption text-fg-caption">
          {listing?.title || "Internship"} · {company?.name || "Company"}
        </p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-1">
        <StatusPill status={applicationBucket(application)} />
        <span className="type-caption text-fg-caption">{timeAgo(application.appliedAt || application.createdAt)}</span>
      </div>
    </li>
  );
}

export function RecentApplicationsCard({
  applications,
  isLoading,
  className,
}: {
  applications: Application[];
  isLoading: boolean;
  className?: string;
}) {
  return (
    <Panel
      title="Recent applications"
      description="Latest in the placement pipeline"
      href="/admin/applications"
      flush
      className={className}
    >
      {isLoading ? (
        <ListSkeleton />
      ) : applications.length === 0 ? (
        <EmptyState icon={<CheckSquare />} title="No recent applications" description="New student applications will appear here." />
      ) : (
        <ul className="divide-y divide-line border-t border-line">
          {applications.map((a) => (
            <ApplicationRow key={a._id} application={a} />
          ))}
        </ul>
      )}
    </Panel>
  );
}

/* Activity ------------------------------------------------------------------------------------- */

const targetIcon: Record<string, typeof Activity> = {
  User: UserRound,
  Company: Building2,
  Listing: Briefcase,
  Application: FileCheck,
  Submission: Inbox,
  Invitation: Mail,
};

const toneChip = {
  success: "bg-success-100 text-success-700",
  error: "bg-error-100 text-error-700",
  info: "bg-info-100 text-info-700",
} as Record<string, string>;

function ActivityRow({ log }: { log: AuditLog }) {
  const Icon = targetIcon[log.targetType] ?? Activity;
  const actor = logActor(log);
  return (
    <li className="flex items-start gap-3 px-4 py-3 sm:px-5">
      <span
        className={cn(
          "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full [&_svg]:size-4",
          toneChip[actionTone(log.action)] ?? toneChip.info,
        )}
      >
        <Icon />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate type-body-sm-medium text-fg-heading">{humanizeAction(log.action)}</p>
        <p className="truncate type-caption text-fg-caption">
          {actor.name} · {log.targetType}
        </p>
      </div>
      <span className="shrink-0 type-caption text-fg-caption">{timeAgo(logTime(log))}</span>
    </li>
  );
}

export function ActivityCard({
  logs,
  isLoading,
  isError,
  className,
}: {
  logs: AuditLog[];
  isLoading: boolean;
  isError: boolean;
  className?: string;
}) {
  return (
    <Panel title="Activity" description="What the team did recently" href="/admin/audit-logs" hrefLabel="Audit log" flush className={className}>
      {isLoading ? (
        <ListSkeleton />
      ) : isError ? (
        <EmptyState icon={<ShieldAlert />} title="Activity unavailable" description="The audit log couldn't be loaded for your account." />
      ) : logs.length === 0 ? (
        <EmptyState icon={<Activity />} title="No activity yet" description="Admin actions will show up here." />
      ) : (
        <ul className="divide-y divide-line border-t border-line">
          {logs.map((log) => (
            <ActivityRow key={log._id} log={log} />
          ))}
        </ul>
      )}
    </Panel>
  );
}

/* Top companies -------------------------------------------------------------------------------- */

function CompactSkeleton() {
  return (
    <div className="space-y-3.5">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="size-7 rounded-full" />
          <Skeleton className="h-3.5 flex-1" />
          <Skeleton className="h-3.5 w-8" />
        </div>
      ))}
    </div>
  );
}

export function TopCompaniesCard({ companies, isLoading }: { companies: TopCompany[] | null | undefined; isLoading: boolean }) {
  const max = Math.max(1, ...(companies ?? []).map((c) => c.applications));
  return (
    <Panel title="Top companies" description="By applications in range" href="/admin/companies">
      {isLoading ? (
        <CompactSkeleton />
      ) : !companies ? (
        <AwaitingData title="Company ranking is on the way" endpoint="GET /api/admin/metrics/top-companies" />
      ) : companies.length === 0 ? (
        <EmptyState icon={<Building2 />} title="No company activity" className="py-8" />
      ) : (
        <ol className="space-y-3.5">
          {companies.map((c, i) => (
            <li key={c.companyId} className="flex items-center gap-3">
              <span className="w-3 shrink-0 type-caption-medium text-fg-caption tabular-nums">{i + 1}</span>
              <Avatar name={c.name} src={c.logo} className="size-7" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate type-body-sm-medium text-fg-heading">{c.name}</p>
                  <span className="shrink-0 type-body-sm-semibold text-fg-heading tabular-nums">
                    {c.applications.toLocaleString()}
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                    <div
                      className={cn("h-full rounded-full", i === 0 ? "bg-brand" : "bg-brand-100")}
                      style={{ width: `${(c.applications / max) * 100}%` }}
                    />
                  </div>
                  <span className="shrink-0 type-caption text-fg-caption">
                    {c.openListings} open · {c.placements} placed
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}

/* Closing this week ---------------------------------------------------------------------------- */

export function ClosingSoonCard({ listings, isLoading }: { listings: ExpiringListing[] | null | undefined; isLoading: boolean }) {
  return (
    <Panel title="Closing this week" description="Listing deadlines in the next 7 days" href="/admin/listings">
      {isLoading ? (
        <CompactSkeleton />
      ) : !listings ? (
        <AwaitingData title="Deadlines are on the way" endpoint="GET /api/admin/metrics/expiring-listings" />
      ) : listings.length === 0 ? (
        <EmptyState icon={<CalendarClock />} title="Nothing closing soon" description="No deadlines in the next 7 days." className="py-8" />
      ) : (
        <ul className="-my-2.5 divide-y divide-line">
          {listings.map((l) => {
            const days = daysUntilLagosDay(l.deadline);
            return (
              <li key={l.listingId} className="flex items-center gap-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="truncate type-body-sm-medium text-fg-heading">{l.title}</p>
                  <p className="truncate type-caption text-fg-caption">
                    {l.companyName ?? "Unknown company"} · {l.applications.toLocaleString()} applicant{l.applications === 1 ? "" : "s"}
                  </p>
                </div>
                <Badge tone={days <= 1 ? "error" : days <= 3 ? "warning" : "neutral"} title={formatDate(l.deadline)}>
                  {lagosDeadlineLabel(l.deadline)}
                </Badge>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

/* Recent sign-ups ------------------------------------------------------------------------------ */

export function RecentSignupsCard({ users, isLoading }: { users: User[]; isLoading: boolean }) {
  return (
    <Panel title="Recent sign-ups" description="Newly joined students and staff" href="/admin/users">
      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
      ) : users.length === 0 ? (
        <EmptyState icon={<UserPlus />} title="No recent users" description="New user signups will appear here." />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {users.map((u) => {
            const name = fullName(u) || u.email;
            return (
              <li key={u.id || u.email}>
                <Link
                  href="/admin/users"
                  className="flex h-full items-start gap-3 rounded-xl border border-line p-3 transition-colors hover:border-divider hover:bg-surface focus-visible:ring-2 focus-visible:ring-brand/20 focus-visible:outline-none"
                >
                  <Avatar name={name} src={u.profilePicture} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate type-body-sm-semibold text-fg-heading">{name}</p>
                      <span className="shrink-0 type-caption text-fg-caption">{timeAgo(u.createdAt)}</span>
                    </div>
                    <p className="truncate type-caption text-fg-caption">{u.email}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <StatusPill status={u.role} />
                      <StatusPill status={u.status} />
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
