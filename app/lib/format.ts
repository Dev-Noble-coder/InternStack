/** "12 Mar 2026" — or "—" when there is no date. */
export function formatDate(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

/** "12 Mar 2026, 14:05". */
export function formatDateTime(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const units: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 60 * 60 * 24 * 365],
  ["month", 60 * 60 * 24 * 30],
  ["week", 60 * 60 * 24 * 7],
  ["day", 60 * 60 * 24],
  ["hour", 60 * 60],
  ["minute", 60],
];

/** "3 hours ago", "in 2 days", "just now". */
export function timeAgo(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const seconds = Math.round((date.getTime() - Date.now()) / 1000);
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: "auto" });
  for (const [unit, size] of units) {
    if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
  }
  return "just now";
}

export function fullName(person?: { firstName?: string; lastName?: string } | null) {
  return `${person?.firstName ?? ""} ${person?.lastName ?? ""}`.trim();
}

/** Lagos is UTC+1 all year (no daylight saving). */
const LAGOS_OFFSET_MS = 60 * 60 * 1000;

/**
 * Whole days until the END of a Lagos calendar day given as `YYYY-MM-DD` (the API's deadline
 * format): 0 = closes today, 1 = tomorrow. Negative once the day has passed.
 */
export function daysUntilLagosDay(ymd: string) {
  const [y, m, d] = ymd.split("-").map(Number);
  if (!y || !m || !d) return NaN;
  const endOfDay = Date.UTC(y, m - 1, d + 1) - LAGOS_OFFSET_MS; // next Lagos midnight
  return Math.floor((endOfDay - Date.now()) / (24 * 60 * 60 * 1000));
}

/** "Closes today", "Closes tomorrow", "In 5 days" for a Lagos `YYYY-MM-DD` deadline. */
export function lagosDeadlineLabel(ymd: string) {
  const days = daysUntilLagosDay(ymd);
  if (Number.isNaN(days)) return "—";
  if (days < 0) return "Closed";
  if (days === 0) return "Closes today";
  if (days === 1) return "Closes tomorrow";
  return `In ${days} days`;
}
