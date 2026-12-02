"use client";

import { type ReactNode, useId, useState } from "react";
import { motion } from "framer-motion";
import { Hourglass } from "lucide-react";
import { cn } from "@/app/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------------------------------ */
/* Column chart — pill bars; the highlighted one solid, the rest hatched                       */
/* ------------------------------------------------------------------------------------------ */

export type Column = { label: string; value: number; highlight?: boolean };

/**
 * Pill-shaped columns with a few grid lines. Hover a column for its value. By default the
 * tallest column is highlighted; pass `highlight` on a column to choose.
 */
export function ColumnChart({
  data,
  height = 200,
  format = (v) => v.toLocaleString(),
  className,
}: {
  data: Column[];
  height?: number;
  format?: (value: number) => string;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map((d) => d.value));
  const nice = niceCeil(max);
  const anyHighlight = data.some((d) => d.highlight);
  const top = data.findIndex((d) => d.value === max);

  return (
    <div className={cn("relative", className)} style={{ height }}>
      {/* Grid + y labels */}
      <div aria-hidden className="absolute inset-0 bottom-6 flex flex-col justify-between">
        {[1, 0.5, 0].map((f) => (
          <div key={f} className="flex items-center gap-3">
            <span className="w-8 text-right type-caption text-fg-caption">{compact(nice * f)}</span>
            <span className="h-px flex-1 border-t border-dashed border-line" />
          </div>
        ))}
      </div>

      <svg aria-hidden className="absolute size-0">
        <defs>
          <pattern id={`hatch-${id}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" className="fill-surface-2" />
            <line x1="0" y1="0" x2="0" y2="6" strokeWidth="2.5" className="stroke-divider" />
          </pattern>
        </defs>
      </svg>

      <ul className="absolute inset-0 bottom-0 left-11 flex items-end justify-around gap-2" role="list">
        {data.map((d, i) => {
          const on = anyHighlight ? !!d.highlight : i === top;
          const h = (d.value / nice) * (height - 24);
          return (
            <li
              key={d.label + i}
              className="relative flex h-full min-w-0 flex-1 flex-col items-center justify-end"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              {hover === i && (
                <span className="absolute z-10 -translate-y-2 rounded-md bg-fg-heading px-2 py-1 type-caption-medium whitespace-nowrap text-white" style={{ bottom: h + 24 }}>
                  {format(d.value)}
                </span>
              )}
              <svg className="w-full max-w-11 overflow-visible" style={{ height: Math.max(h, 6) }} aria-label={`${d.label}: ${format(d.value)}`} role="img">
                <motion.rect
                  x="0"
                  width="100%"
                  rx="999"
                  initial={{ height: 0, y: Math.max(h, 6) }}
                  whileInView={{ height: Math.max(h, 6), y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: i * 0.04, ease }}
                  className={cn(on ? "fill-brand" : "", hover === i && !on && "opacity-80")}
                  fill={on ? undefined : `url(#hatch-${id})`}
                />
              </svg>
              <span className={cn("mt-2 h-4 truncate type-caption", on ? "text-fg-heading" : "text-fg-caption")}>{d.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Half-ring gauge                                                                             */
/* ------------------------------------------------------------------------------------------ */

/** A half-circle gauge with the value in the middle, e.g. profile strength or placement rate. */
export function Gauge({
  value,
  label,
  tone = "brand",
  size = 200,
}: {
  /** 0–100 */
  value: number;
  label?: ReactNode;
  tone?: "brand" | "amber" | "success";
  size?: number;
}) {
  const v = Math.max(0, Math.min(100, value));
  const r = 80;
  const len = Math.PI * r;
  const stroke = { brand: "stroke-brand", amber: "stroke-amber", success: "stroke-success-500" }[tone];
  return (
    <div className="relative mx-auto" style={{ width: size, height: size * 0.6 }}>
      <svg viewBox="0 0 200 110" className="h-full w-full overflow-visible">
        <path d="M20 100 A80 80 0 0 1 180 100" fill="none" strokeWidth="18" strokeLinecap="round" className="stroke-surface-2" />
        <path
          d="M20 100 A80 80 0 0 1 180 100"
          fill="none"
          strokeWidth="18"
          strokeLinecap="round"
          strokeDasharray="2 7"
          className="stroke-divider"
        />
        <motion.path
          d="M20 100 A80 80 0 0 1 180 100"
          fill="none"
          strokeWidth="18"
          strokeLinecap="round"
          className={stroke}
          strokeDasharray={len}
          initial={{ strokeDashoffset: len }}
          whileInView={{ strokeDashoffset: len * (1 - v / 100) }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease }}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <p className="type-stat-lg text-fg-heading">{Math.round(v)}%</p>
        {label && <p className="mt-1 type-caption text-fg-caption">{label}</p>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Sparkline                                                                                   */
/* ------------------------------------------------------------------------------------------ */

export function Sparkline({
  values,
  className,
  tone = "brand",
}: {
  values: number[];
  className?: string;
  tone?: "brand" | "amber" | "white" | "success";
}) {
  if (values.length < 2) return null;
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const w = 100;
  const h = 32;
  const pts = values.map((v, i) => [(i / (values.length - 1)) * w, h - ((v - min) / (max - min || 1)) * h]);
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const color = { brand: "stroke-brand", amber: "stroke-amber", white: "stroke-white", success: "stroke-success-500" }[tone];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" className={cn("h-8 w-full overflow-visible", className)} aria-hidden>
      <motion.path
        d={d}
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        className={color}
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease }}
      />
    </svg>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Segmented bar + legend                                                                      */
/* ------------------------------------------------------------------------------------------ */

export type Segment = { key: string; label: string; value: number; className: string };

/** One bar split by share, with a legend of counts underneath. */
export function SegmentBar({ segments, className }: { segments: Segment[]; className?: string }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  return (
    <div className={className}>
      <div className="flex h-3 w-full gap-1 overflow-hidden rounded-full">
        {total === 0 ? (
          <div className="h-full w-full rounded-full bg-surface-2" />
        ) : (
          segments
            .filter((s) => s.value > 0)
            .map((s, i) => (
              <motion.div
                key={s.key}
                className={cn("h-full rounded-full", s.className)}
                initial={{ flexGrow: 0 }}
                whileInView={{ flexGrow: s.value }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: i * 0.05, ease }}
                style={{ flexBasis: 0 }}
              />
            ))
        )}
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
        {segments.map((s) => (
          <li key={s.key} className="flex items-center gap-2 type-caption text-fg-body">
            <span className={cn("size-2 shrink-0 rounded-full", s.className)} />
            <span className="truncate">{s.label}</span>
            <span className="ml-auto type-caption-medium text-fg-heading">{s.value.toLocaleString()}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Awaiting-data state                                                                         */
/* ------------------------------------------------------------------------------------------ */

/**
 * What a metrics card shows until its backend endpoint exists. Pass `endpoint` on admin pages
 * (the team knows what it means); leave it off for students.
 */
export function AwaitingData({
  title = "Coming soon",
  endpoint,
  className,
}: {
  title?: string;
  endpoint?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex h-full min-h-40 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-divider bg-surface px-4 py-8 text-center",
        className,
      )}
    >
      <Hourglass className="size-5 text-fg-caption" />
      <p className="type-body-sm-medium text-fg-heading">{title}</p>
      {endpoint && <code className="rounded bg-surface-2 px-1.5 py-0.5 type-caption text-fg-caption">{endpoint}</code>}
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */

function niceCeil(n: number) {
  const pow = 10 ** Math.floor(Math.log10(n));
  const f = n / pow;
  const step = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10;
  return step * pow;
}

function compact(n: number) {
  if (n >= 1000) return `${Math.round(n / 100) / 10}k`;
  return String(Math.round(n));
}
