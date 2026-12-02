import { isAxiosError } from "axios";
import type { ApiErrorResponse } from "@/app/types/auth";

/** The `{ code, message }` an API error carries; empty when the request didn't reach the API. */
export function getApiError(err: unknown): { message?: string; code?: string } {
  if (isAxiosError<ApiErrorResponse>(err)) {
    const error = err.response?.data?.error;
    return { message: error?.message, code: error?.code };
  }
  return {};
}

/** The API's error message from a failed request, or `fallback`. */
export function apiErrorMessage(err: unknown, fallback: string): string {
  return getApiError(err).message || fallback;
}
