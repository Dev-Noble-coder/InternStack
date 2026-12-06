import { useQuery } from "@tanstack/react-query";
import { metricsService } from "../services/metrics.service";
import { studentService } from "../services/student.service";
import { applicationBucket } from "../lib/applications";
import type { MetricsRange } from "../types/metrics";

/*
 * Dashboard metrics. The `/metrics/*` hooks return `data === null` when the endpoint isn't
 * available to this user (not deployed yet, or the wrong role) — render a quiet "Awaiting data"
 * state for that, not an error.
 */

const metricsQuery = { staleTime: 5 * 60 * 1000, retry: false } as const;

export const METRICS_KEYS = {
  all: ["metrics"] as const,
  admin: (name: string, ...args: unknown[]) => ["metrics", "admin", name, ...args] as const,
  student: ["metrics", "student"] as const,
};

export const useAdminOverviewMetrics = (range: MetricsRange) =>
  useQuery({
    queryKey: METRICS_KEYS.admin("overview", range),
    queryFn: () => metricsService.adminOverview(range),
    ...metricsQuery,
  });

export const useAdminReviewSpeed = (range: MetricsRange) =>
  useQuery({
    queryKey: METRICS_KEYS.admin("review-speed", range),
    queryFn: () => metricsService.adminReviewSpeed(range),
    ...metricsQuery,
  });

export const useAdminTopCompanies = (range: MetricsRange) =>
  useQuery({
    queryKey: METRICS_KEYS.admin("top-companies", range),
    queryFn: () => metricsService.adminTopCompanies(range),
    ...metricsQuery,
  });

export const useAdminExpiringListings = (days = 7) =>
  useQuery({
    queryKey: METRICS_KEYS.admin("expiring", days),
    queryFn: () => metricsService.adminExpiringListings(days),
    ...metricsQuery,
  });

export const useAdminBreakdown = (by: "location" | "category" | "institution", range: MetricsRange) =>
  useQuery({
    queryKey: METRICS_KEYS.admin("breakdown", by, range),
    queryFn: () => metricsService.adminBreakdown(by, range),
    ...metricsQuery,
  });

export const useStudentMetrics = () =>
  useQuery({ queryKey: METRICS_KEYS.student, queryFn: () => metricsService.student(), ...metricsQuery });

/**
 * Status counts for applications (exclusive buckets — see PipelineMetrics), submissions and
 * listings, plus the placement rate. `data === null` until the endpoint is deployed.
 */
export const useAdminPipeline = (range: MetricsRange = "30d") =>
  useQuery({
    queryKey: METRICS_KEYS.admin("pipeline", range),
    queryFn: () => metricsService.adminPipeline(range),
    ...metricsQuery,
  });

/**
 * The student's applications counted by status (one list call, counted here). A confirmed
 * placement counts under "placement confirmed", not "accepted" — see lib/applications.
 */
export function useStudentApplicationBreakdown() {
  const query = useQuery({
    queryKey: ["student", "applications", { limit: 50, breakdown: true }],
    queryFn: () => studentService.getApplications({ limit: 50 }),
    staleTime: 60 * 1000,
  });
  const items = query.data?.data.items ?? [];
  const byStatus = items.reduce<Record<string, number>>((acc, app) => {
    const bucket = applicationBucket(app);
    acc[bucket] = (acc[bucket] ?? 0) + 1;
    return acc;
  }, {});
  return { byStatus, items, total: query.data?.data.pagination.total ?? items.length, isLoading: query.isLoading };
}
