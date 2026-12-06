import { isAxiosError } from "axios";
import { axiosInstance } from "../lib/axios";
import type { ApiResponse } from "../types/common";
import type {
  AdminOverviewMetrics,
  BreakdownRow,
  ExpiringListing,
  MetricsRange,
  PipelineMetrics,
  ReviewSpeedMetrics,
  StudentMetrics,
  TopCompany,
} from "../types/metrics";

/**
 * GET a metrics endpoint. Resolves to `null` when the endpoint isn't available to this user —
 * 404/501 (not deployed yet) or 403 (e.g. an admin browsing the student portal hits the
 * students-only `/api/student/metrics`) — so the card shows "Awaiting data" instead of an error.
 * Any other failure still throws.
 */
async function getMetric<T>(url: string, params?: Record<string, unknown>): Promise<T | null> {
  try {
    const { data } = await axiosInstance.get<ApiResponse<T>>(url, { params });
    return data.data;
  } catch (err) {
    if (isAxiosError(err) && [403, 404, 501].includes(err.response?.status ?? 0)) return null;
    throw err;
  }
}

export const metricsService = {
  adminOverview: (range: MetricsRange) =>
    getMetric<AdminOverviewMetrics>("/api/admin/metrics/overview", { range }),
  adminPipeline: (range: MetricsRange) => getMetric<PipelineMetrics>("/api/admin/metrics/pipeline", { range }),
  adminReviewSpeed: (range: MetricsRange) =>
    getMetric<ReviewSpeedMetrics>("/api/admin/metrics/review-speed", { range }),
  adminTopCompanies: (range: MetricsRange, limit = 5) =>
    getMetric<TopCompany[]>("/api/admin/metrics/top-companies", { range, limit }),
  adminExpiringListings: (days = 7) =>
    getMetric<ExpiringListing[]>("/api/admin/metrics/expiring-listings", { days }),
  adminBreakdown: (by: "location" | "category" | "institution", range: MetricsRange) =>
    getMetric<BreakdownRow[]>("/api/admin/metrics/breakdown", { by, range }),
  student: () => getMetric<StudentMetrics>("/api/student/metrics"),
};
