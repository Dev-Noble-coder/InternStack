"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, CalendarDays, Check, CircleAlert, Plane } from "lucide-react";
import type { StudentProfile } from "@/app/types/student";
import type { StudentMetrics } from "@/app/types/metrics";
import { cn } from "@/app/lib/utils";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Skeleton } from "@/app/components/ui/misc";
import { Gauge } from "@/app/components/charts";
import { Panel, daysUntil, shortDate } from "@/app/features/student/overview/panel";

/* ------------------------------------------------------------------------------------------ */
/* SIWES countdown — the navy hero card                                                        */
/* ------------------------------------------------------------------------------------------ */

/** Lead time the "countdown" progress line covers before the start date. */
const LEAD_DAYS = 180;

export function SiwesCountdown({
  profile,
  loading,
  now,
}: {
  profile?: StudentProfile;
  loading: boolean;
  now: number;
}) {
  const start = profile?.internshipStartPeriod;
  const end = profile?.internshipEndPeriod;

  let big = "";
  let unit = "";
  let caption = "";
  let progress = 0;
  let phase: "before" | "during" | "after" = "before";

  if (start) {
    const toStart = daysUntil(start, now);
    const toEnd = end ? daysUntil(end, now) : null;
    if (toStart > 0) {
      phase = "before";
      big = String(toStart);
      unit = toStart === 1 ? "day to go" : "days to go";
      caption = "until your SIWES starts";
      progress = Math.max(0, Math.min(100, ((LEAD_DAYS - toStart) / LEAD_DAYS) * 100));
    } else if (toEnd !== null && toEnd >= 0 && end) {
      phase = "during";
      const total = Math.max(1, daysUntil(end, new Date(start).getTime()));
      const day = Math.min(total, -toStart + 1);
      big = String(day);
      unit = `of ${total} days`;
      caption = toEnd === 0 ? "Final day of your SIWES" : `${toEnd} days left in your placement`;
      progress = (day / total) * 100;
    } else if (toEnd !== null && toEnd < 0) {
      phase = "after";
      big = "Done";
      unit = "";
      caption = "Your SIWES period has ended";
      progress = 100;
    } else {
      phase = "during";
      big = String(-toStart + 1);
      unit = "days in";
      caption = "Add an end date to track progress";
      progress = 50;
    }
  }

  return (
    <div className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-brand bg-brand p-5 text-white sm:p-6">
      {/* Line-art corner arcs */}
      <svg aria-hidden viewBox="0 0 160 160" className="pointer-events-none absolute -top-10 -right-10 size-44 text-white/10">
        <circle cx="80" cy="80" r="40" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="80" cy="80" r="60" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <circle cx="80" cy="80" r="79" fill="none" stroke="currentColor" strokeWidth="1.5" />
      </svg>

      <div className="relative flex items-center justify-between gap-3">
        <p className="type-label text-white/70">SIWES countdown</p>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-amber">
          <Plane className="size-4" />
        </span>
      </div>

      {loading ? (
        <div className="relative mt-6 flex flex-1 flex-col gap-3">
          <Skeleton className="h-12 w-32 bg-white/10" />
          <Skeleton className="h-3 w-40 bg-white/10" />
          <Skeleton className="mt-auto h-1.5 w-full bg-white/10" />
        </div>
      ) : !start ? (
        <div className="relative mt-6 flex flex-1 flex-col">
          <p className="type-h3 text-white">When does your SIWES start?</p>
          <p className="mt-1.5 type-body-sm text-white/70">
            Set your SIWES period so we can count down and match openings to your dates.
          </p>
          <Button variant="accent" size="sm" asChild className="mt-auto self-start">
            <Link href="/dashboard/profile">
              Set SIWES period
              <ArrowRight />
            </Link>
          </Button>
        </div>
      ) : (
        <div className="relative mt-6 flex flex-1 flex-col">
          <div className="flex items-baseline gap-2">
            <span className="type-stat-lg text-white">{big}</span>
            {unit && <span className="type-body-sm-medium text-white/70">{unit}</span>}
          </div>
          <p className="mt-1 type-body-sm text-white/70">{caption}</p>

          <div className="mt-auto pt-6">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={cn("h-full rounded-full transition-[width] duration-700 ease-out", phase === "after" ? "bg-success-500" : "bg-amber")}
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <span className="inline-flex min-w-0 items-center gap-1.5 type-caption text-white/70">
                <CalendarDays className="size-3.5 shrink-0" />
                <span className="truncate">
                  {shortDate(start, true)}
                  {end ? ` – ${shortDate(end, true)}` : ""}
                </span>
              </span>
              <Link href="/dashboard/profile" className="shrink-0 type-caption-medium text-amber hover:underline">
                Edit
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Profile strength — half-ring gauge                                                          */
/* ------------------------------------------------------------------------------------------ */

export function ProfileStrength({
  completion,
  ready,
  loading,
}: {
  completion: number;
  ready: boolean;
  loading: boolean;
}) {
  return (
    <Panel
      title="Profile strength"
      description="What employers see with every application"
      aside={
        loading ? null : ready ? (
          <Badge tone="success">
            <BadgeCheck />
            Ready
          </Badge>
        ) : (
          <Badge tone="warning">
            <CircleAlert />
            Incomplete
          </Badge>
        )
      }
    >
      {loading ? (
        <div className="flex flex-1 flex-col items-center gap-4">
          <Skeleton className="h-28 w-48 rounded-t-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center">
          <Gauge
            value={completion}
            tone={ready ? "success" : "brand"}
            size={210}
            label={ready ? "Ready to apply" : "Complete to unlock 1-click apply"}
          />
          <Button variant={ready ? "outline" : "default"} size="sm" asChild className="mt-auto w-full">
            <Link href="/dashboard/profile">
              {ready ? "Review profile" : "Complete profile"}
              <ArrowRight />
            </Link>
          </Button>
        </div>
      )}
    </Panel>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Profile checklist                                                                           */
/* ------------------------------------------------------------------------------------------ */

type ChecklistItem = StudentMetrics["profileChecklist"][number];

/** The checklist worked out from the profile — used only while `/api/student/metrics` is unavailable. */
export function deriveChecklist(p?: StudentProfile): ChecklistItem[] {
  return [
    // Same keys, labels and order as the API's checklist (see the metrics contract).
    { key: "cv", label: "Upload your CV", done: !!p?.cv?.url },
    { key: "institution", label: "Add your institution", done: !!p?.institution?.trim() },
    { key: "matricNumber", label: "Add your matric number", done: !!p?.matricNumber?.trim() },
    { key: "departmentAndLevel", label: "Add your department and level", done: !!p?.department?.trim() && !!p?.level?.trim() },
    { key: "skills", label: "Add at least 5 skills", done: (p?.skills?.length ?? 0) >= 5 },
    { key: "preferredLocations", label: "Add preferred locations", done: (p?.preferredLocations?.length ?? 0) > 0 },
    { key: "internshipPeriod", label: "Set your internship period", done: !!p?.internshipStartPeriod && !!p?.internshipEndPeriod },
  ];
}

/** How many open items the checklist shows before "Show all". */
const CHECKLIST_PREVIEW = 4;

/**
 * Progress across every item (the API sends 7), then the next few to-dos in order. "Show all"
 * expands to the full list with done items struck through.
 */
export function ProfileChecklist({
  items,
  loading,
  className,
}: {
  items: ChecklistItem[];
  loading: boolean;
  className?: string;
}) {
  const [showAll, setShowAll] = useState(false);
  const done = items.filter((i) => i.done).length;
  const todo = items.filter((i) => !i.done);
  const visible = showAll ? items : todo.slice(0, CHECKLIST_PREVIEW);
  const hidden = items.length - visible.length;
  const pct = items.length ? Math.round((done / items.length) * 100) : 0;

  return (
    <Panel
      title="Profile checklist"
      description={loading ? "Checking your profile…" : done === items.length ? "All done — nice work" : `${done} of ${items.length} complete`}
      href="/dashboard/profile"
      hrefLabel="Edit profile"
      className={className}
    >
      {loading ? (
        <div className="flex flex-col gap-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-5 w-full" />
          ))}
        </div>
      ) : (
        <>
          <div className="mb-4 flex items-center gap-3">
            <div
              className="h-2 flex-1 overflow-hidden rounded-full bg-surface-2"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Profile checklist progress"
            >
              <div className="h-full rounded-full bg-brand transition-[width] duration-700" style={{ width: `${pct}%` }} />
            </div>
            <span className="type-caption-medium text-fg-heading tabular-nums">{pct}%</span>
          </div>

          {todo.length === 0 && !showAll ? (
            <p className="flex items-center gap-2 type-body-sm text-success-700">
              <BadgeCheck className="size-4" /> Every item is done.
            </p>
          ) : (
            <>
              {!showAll && <p className="mb-2.5 type-caption-medium text-fg-caption">Next up</p>}
              <ul className="grid gap-x-6 gap-y-2.5 md:grid-cols-2 xl:grid-cols-1">
                {visible.map((item) => (
                  <li key={item.key} className="flex min-w-0 items-center gap-2.5">
                    {item.done ? (
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success-500 text-white">
                        <Check className="size-3" strokeWidth={3} />
                      </span>
                    ) : (
                      <span className="size-5 shrink-0 rounded-full border-2 border-dashed border-divider" />
                    )}
                    <span className={cn("truncate type-body-sm", item.done ? "text-fg-caption line-through" : "text-fg-heading")}>
                      {item.label}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {(hidden > 0 || showAll) && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="mt-3 inline-flex items-center gap-1 rounded type-caption-medium text-brand outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/20"
            >
              {showAll ? "Show less" : `Show all ${items.length}`}
            </button>
          )}
        </>
      )}
    </Panel>
  );
}
