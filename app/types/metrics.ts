/** Shapes for the dashboard metrics endpoints — see docs/backend-dashboard-metrics.md. */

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
  applications: Record<string, number>;
  submissions: Record<string, number>;
  listings: Record<string, number>;
}

export interface ReviewSpeedMetrics {
  applicationToReviewHours: { median: number; p90: number };
  reviewToDecisionHours: { median: number; p90: number };
  submissionToApprovalHours: { median: number; p90: number };
  awaitingReviewOver48h: number;
}

export interface TopCompany {
  companyId: string;
  name: string;
  logo?: string;
  openListings: number;
  applications: number;
  placements: number;
}

export interface ExpiringListing {
  listingId: string;
  title: string;
  companyName: string;
  deadline: string;
  applications: number;
}

export interface BreakdownRow {
  key: string;
  applications: number;
  placements: number;
}

export interface StudentMetrics {
  activity: { week: string; applications: number; responses: number }[];
  responseRate: number;
  medianResponseDays: number;
  matchingListings: number;
  profileChecklist: { key: string; label: string; done: boolean }[];
  deadlinesThisWeek: number;
}
