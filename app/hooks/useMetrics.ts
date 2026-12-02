import { useQueries, useQuery } from "@tanstack/react-query";
import { metricsService } from "../services/metrics.service";
import { adminService } from "../services/admin.service";
import { studentService } from "../services/student.service";
import type { MetricsRange, PipelineMetrics } from "../types/metrics";

/*
 * Dashboard metrics. The `/metrics/*` hooks return `data === null` while the backend endpoint
 * doesn't exist yet (see docs/backend-dashboard-metrics.md) — render an "Awaiting data" state
 * for that, not an error.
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

const APPLICATION_STATUSES = ["applied", "reviewed", "accepted", "rejected", "withdrawn", "placement confirmed"];
const SUBMISSION_STATUSES = ["pending", "processing", "reviewed", "failed", "approved", "rejected"];
const LISTING_STATUSES = ["published", "closed", "expired"];

/**
 * Status counts for applications, submissions and listings. Uses
 * `/api/admin/metrics/pipeline` when it exists; until then, one `limit=1` list call per
 * status and reads `pagination.total` (works with today's API).
 */
export function useAdminPipeline(range: MetricsRange = "30d") {
  const direct = useQuery({
    queryKey: METRICS_KEYS.admin("pipeline", range),
    queryFn: () => metricsService.adminPipeline(range),
    ...metricsQuery,
  });
  const fallback = direct.isSuccess && direct.data === null;

  const counts = useQueries({
    queries: [
      ...APPLICATION_STATUSES.map((status) => ({
        queryKey: ["metrics", "admin", "count", "applications", status],
        queryFn: () => adminService.getApplications({ status, limit: 1 }),
      })),
      ...SUBMISSION_STATUSES.map((status) => ({
        queryKey: ["metrics", "admin", "count", "submissions", status],
        queryFn: () => adminService.getSubmissions({ status, limit: 1 }),
      })),
      ...LISTING_STATUSES.map((status) => ({
        queryKey: ["metrics", "admin", "count", "listings", status],
        queryFn: () => adminService.getListings({ status, limit: 1 }),
      })),
    ].map((q) => ({ ...q, enabled: fallback, staleTime: 60 * 1000 })),
  });

  if (direct.data) return { data: direct.data, isLoading: false };
  if (!fallback) return { data: undefined, isLoading: direct.isLoading };

  const total = (i: number) => counts[i]?.data?.data.pagination.total ?? 0;
  let i = 0;
  const pick = (statuses: string[]) =>
    Object.fromEntries(statuses.map((status) => [status, total(i++)])) as Record<string, number>;
  const data: PipelineMetrics = {
    applications: pick(APPLICATION_STATUSES),
    submissions: pick(SUBMISSION_STATUSES),
    listings: pick(LISTING_STATUSES),
  };
  return { data, isLoading: counts.some((q) => q.isLoading) };
}

/** The student's applications counted by status (today's API: one list call, counted here). */
export function useStudentApplicationBreakdown() {
  const query = useQuery({
    queryKey: ["student", "applications", { limit: 50, breakdown: true }],
    queryFn: () => studentService.getApplications({ limit: 50 }),
    staleTime: 60 * 1000,
  });
  const items = query.data?.data.items ?? [];
  const byStatus = items.reduce<Record<string, number>>((acc, app) => {
    acc[app.status] = (acc[app.status] ?? 0) + 1;
    return acc;
  }, {});
  return { byStatus, items, total: query.data?.data.pagination.total ?? items.length, isLoading: query.isLoading };
}
