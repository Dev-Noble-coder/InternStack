export { apiErrorMessage } from "@/app/lib/api-error";

/** The first value of a search param that may be repeated (`?email=a&email=b`). */
export function firstParam(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
