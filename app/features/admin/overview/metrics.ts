import type { Column } from "@/app/components/charts";
import type { AdminOverviewMetrics, MetricsRange, TrendValue } from "@/app/types/metrics";

export const RANGES: { id: MetricsRange; label: string }[] = [
  { id: "7d", label: "7d" },
  { id: "30d", label: "30d" },
  { id: "90d", label: "90d" },
];

export const RANGE_LABEL: Record<MetricsRange, string> = {
  "7d": "last 7 days",
  "30d": "last 30 days",
  "90d": "last 90 days",
};

/** "YYYY-MM-DD" as a local date (no UTC shift). */
function day(value: string) {
  return new Date(`${value}T00:00:00`);
}

/**
 * The daily series grouped into columns: one per day for 7d, ~10 columns otherwise
 * (3 days each for 30d, 9 for 90d). The latest column is highlighted.
 */
export function bucketSeries(
  series: AdminOverviewMetrics["series"],
  range: MetricsRange,
  key: "applications" | "signups" | "placements" = "applications",
): Column[] {
  if (series.length === 0) return [];
  const size = range === "7d" ? 1 : Math.max(1, Math.ceil(series.length / 10));
  const columns: Column[] = [];
  for (let i = 0; i < series.length; i += size) {
    const chunk = series.slice(i, i + size);
    const start = day(chunk[0].date);
    const label =
      size === 1 && range === "7d"
        ? start.toLocaleDateString(undefined, { weekday: "short" })
        : start.toLocaleDateString(undefined, { day: "numeric", month: "short" });
    columns.push({ label, value: chunk.reduce((sum, d) => sum + (d[key] ?? 0), 0) });
  }
  columns[columns.length - 1].highlight = true;
  return columns;
}

/** A StatCard trend from a metrics total, or undefined when there is no delta. */
export function trendOf(t?: TrendValue | null) {
  if (!t || t.delta === null || t.delta === undefined) return undefined;
  const v = Math.round(t.delta * 10) / 10;
  return { value: `${v > 0 ? "+" : ""}${v}%`, isPositive: v >= 0 };
}

/** 0–100, rounded to one decimal; 0 when the whole is 0. */
export function percent(part: number, whole: number) {
  if (!whole) return 0;
  return Math.round((part / whole) * 1000) / 10;
}

/** "18h", "2.2d". */
export function formatHours(hours: number | null | undefined) {
  if (hours === null || hours === undefined || !Number.isFinite(hours)) return "—";
  if (hours < 1) return `${Math.round(hours * 60)}m`;
  if (hours < 48) return `${Math.round(hours * 10) / 10}h`;
  return `${Math.round((hours / 24) * 10) / 10}d`;
}

/** "APPLICATION_STATUS_UPDATED" → "Application status updated". */
export function humanizeAction(action: string) {
  const text = action.replace(/[._]+/g, " ").trim().toLowerCase();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : "Activity";
}
