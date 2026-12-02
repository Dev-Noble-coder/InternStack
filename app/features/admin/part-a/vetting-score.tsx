"use client";

import { Check, Minus } from "lucide-react";
import { cn } from "@/app/lib/utils";
import { Progress } from "@/app/components/ui/misc";
import type { VettingBreakdown } from "@/app/types/admin";

function scoreTone(score: number) {
  if (score >= 70) return { stroke: "stroke-success-500", text: "text-success-700", label: "Strong match" };
  if (score >= 40) return { stroke: "stroke-warning-500", text: "text-warning-700", label: "Moderate match" };
  return { stroke: "stroke-error-500", text: "text-error-700", label: "Weak match" };
}

/** The advisory vetting score as a ring, with its total in the middle. */
export function ScoreRing({ score }: { score: number }) {
  const clamped = Math.max(0, Math.min(100, score));
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const tone = scoreTone(clamped);
  return (
    <div className="flex items-center gap-4">
      <div className="relative size-28 shrink-0">
        <svg viewBox="0 0 100 100" className="size-full -rotate-90" aria-hidden>
          <circle cx="50" cy="50" r={radius} fill="none" strokeWidth="8" className="stroke-surface-2" />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            strokeWidth="8"
            strokeLinecap="round"
            className={cn("transition-[stroke-dashoffset] duration-700 ease-out", tone.stroke)}
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - clamped / 100)}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="type-stat text-fg-heading">{clamped}</span>
          <span className="type-caption text-fg-caption">of 100</span>
        </div>
      </div>
      <div className="min-w-0">
        <p className="type-label text-fg-caption">Vetting score</p>
        <p className={cn("mt-1 type-body-sm-semibold", tone.text)}>{tone.label}</p>
        <p className="mt-1 type-caption text-fg-caption">Advisory only — use it alongside the CV.</p>
      </div>
    </div>
  );
}

function PercentRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className="type-body-sm text-fg-body">{label}</span>
        <span className="type-body-sm-semibold text-fg-heading">{value}%</span>
      </div>
      <Progress value={value} tone={value >= 70 ? "success" : value >= 40 ? "amber" : "brand"} />
    </div>
  );
}

function CheckRow({ label, ok, yes, no }: { label: string; ok: boolean; yes: string; no: string }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-3">
        <span className="type-body-sm text-fg-body">{label}</span>
        <span
          className={cn(
            "inline-flex items-center gap-1 type-caption-medium [&_svg]:size-3.5",
            ok ? "text-success-700" : "text-fg-caption",
          )}
        >
          {ok ? <Check /> : <Minus />}
          {ok ? yes : no}
        </span>
      </div>
      <Progress value={ok ? 100 : 0} tone="success" />
    </div>
  );
}

/** The four parts of the vetting score as labelled bars. */
export function ScoreBreakdown({ breakdown }: { breakdown?: VettingBreakdown }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <PercentRow label="Profile completeness" value={breakdown?.profileCompleteness ?? 0} />
      <PercentRow label="Skills match" value={breakdown?.skillsMatch ?? 0} />
      <CheckRow label="CV present" ok={!!breakdown?.cvPresent} yes="Verified" no="Missing" />
      <CheckRow label="SIWES eligibility" ok={!!breakdown?.eligibility} yes="Eligible" no="Pending" />
    </div>
  );
}
