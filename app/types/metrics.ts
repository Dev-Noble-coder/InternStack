/**
 * Shapes for the dashboard metrics endpoints. Source of truth: the backend's
 * "Dashboard metrics contract" (summarised in docs/backend-dashboard-metrics.md).
 *
 * A placement is an application with `status: "accepted"` AND `placement.confirmed === true` —
 * "placement confirmed" is a derived bucket, not a stored status.
 */

export type MetricsRange = "7d" | "30d" | "90d";

export interface TrendValue {
  value: number;
  /** % change vs the previous period of the same length; null when that period was zero. */
  delta: number | null;
}

export interface AdminOverviewMetrics {
  range: MetricsRange;
  totals: {
    signups: TrendValue;
    applications: TrendValue;
    placements: TrendValue;
    newListings: TrendValue;
  };
  series: { date: string; signups: number; applications: number; placements: number }[];
}

export interface PipelineMetrics {
  /** Exclusive buckets: accepted-and-confirmed counts only under "placement confirmed". */
  applications: Record<string, number>;
  submissions: Record<string, number>;
  /** Current totals, not range-filtered. */
  listings: Record<string, number>;
  /** Confirmed placements whose status is not "accepted" (data to fix). */
  placementAnomalies: number;
  /** Ids of those applications (up to 50), to open them for review. */
  placementAnomalyIds: string[];
  /** placement confirmed ÷ (accepted + placement confirmed), 0–1; null when that is zero. */
  placementRate: number | null;
}

/** Median and p90 hours; both null when there were no samples. */
export interface HoursSummary {
  median: number | null;
  p90: number | null;
}

export interface ReviewSpeedMetrics {
  applicationToReviewHours: HoursSummary;
  reviewToDecisionHours: HoursSummary;
  submissionToApprovalHours: HoursSummary;
  /** Applications still "applied" for longer than `slaHours` (all time, not range-filtered). */
  awaitingReviewOverSla: number;
  /** The configured review SLA in hours. */
  slaHours: number;
  /** Reviewed/accepted/rejected applications with no response timestamp. */
  missingResponseCount: number;
}

export interface TopCompany {
  companyId: string;
  name: string;
  logo: string | null;
  openListings: number;
  applications: number;
  placements: number;
}

export interface ExpiringListing {
  listingId: string;
  title: string;
  companyName: string | null;
  /** Lagos calendar day, YYYY-MM-DD. */
  deadline: string;
  applications: number;
}

export interface BreakdownRow {
  key: string;
  applications: number;
  placements: number;
}

export interface StudentMetrics {
  /** Last 8 Monday-start Lagos weeks, ascending. */
  activity: { week: string; applications: number; responses: number }[];
  /** 0–1; null when the student has no non-withdrawn applications. */
  responseRate: number | null;
  /** null when no application has had a response yet. */
  medianResponseDays: number | null;
  /** null when the student has set neither preferred locations nor internship type. */
  matchingListings: number | null;
  /** 7 items, in the order to do them; the same rule as `completionPercentage`. */
  profileChecklist: { key: string; label: string; done: boolean }[];
  /** Matching listings closing in the next 7 days that the student hasn't applied to. */
  deadlinesThisWeek: number;
}
