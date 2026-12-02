"use client";

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/app/lib/utils";
import type { Pagination } from "@/app/types/common";
import { Button } from "@/app/components/ui/button";
import { Skeleton } from "@/app/components/ui/misc";
import { EmptyState } from "@/app/components/empty-state";

export interface Column<T> {
  key: string;
  header: ReactNode;
  render?: (item: T, index: number) => ReactNode;
  width?: string;
  align?: "left" | "center" | "right";
  className?: string;
}

const alignClass = { left: "text-left", center: "text-center", right: "text-right" };

/**
 * A table on wide screens and a stack of cards on phones (pass `renderMobileCard`, or each row
 * shows as label/value pairs). Handles loading, empty and pagination.
 */
export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  isLoading = false,
  emptyTitle = "Nothing here yet",
  emptyDescription = "There are no items to show right now.",
  emptyIcon,
  pagination,
  onPageChange,
  onRowClick,
  renderMobileCard,
  toolbar,
  className,
}: {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T, index: number) => string;
  isLoading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: ReactNode;
  pagination?: Pagination;
  onPageChange?: (page: number) => void;
  onRowClick?: (item: T) => void;
  renderMobileCard?: (item: T, index: number) => ReactNode;
  /** Search and filters above the table, inside its frame. */
  toolbar?: ReactNode;
  className?: string;
}) {
  const cell = (item: T, index: number, col: Column<T>) =>
    col.render
      ? col.render(item, index)
      : String((item as Record<string, unknown>)[col.key] ?? "—");

  return (
    <div
      className={cn(
        "flex w-full flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-card",
        className,
      )}
    >
      {toolbar && <div className="border-b border-line p-4">{toolbar}</div>}

      {/* Wide screens: a table */}
      <div className="hidden w-full overflow-x-auto md:block">
        <table className="w-full type-body-sm text-fg-body">
          <thead className="border-b border-line bg-surface">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  style={{ width: col.width }}
                  className={cn(
                    "px-5 py-3 type-label text-fg-caption",
                    alignClass[col.align ?? "left"],
                    col.className,
                  )}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <tr key={i}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-5 py-4">
                      <Skeleton className="h-4 w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} />
                </td>
              </tr>
            ) : (
              data.map((item, index) => (
                <tr
                  key={keyExtractor(item, index)}
                  onClick={onRowClick ? () => onRowClick(item) : undefined}
                  className={cn(
                    "transition-colors",
                    onRowClick ? "cursor-pointer hover:bg-brand-50/50" : "hover:bg-surface/70",
                  )}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn("px-5 py-3.5 align-middle", alignClass[col.align ?? "left"], col.className)}
                    >
                      {cell(item, index, col)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Phones: cards */}
      <div className="divide-y divide-line md:hidden">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2.5 p-4">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          ))
        ) : data.length === 0 ? (
          <EmptyState icon={emptyIcon} title={emptyTitle} description={emptyDescription} />
        ) : (
          data.map((item, index) => (
            <div
              key={keyExtractor(item, index)}
              onClick={onRowClick ? () => onRowClick(item) : undefined}
              className={cn("p-4", onRowClick && "cursor-pointer active:bg-surface")}
            >
              {renderMobileCard ? (
                renderMobileCard(item, index)
              ) : (
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                  {columns.map((col) => (
                    <div key={col.key} className="contents">
                      <dt className="type-caption text-fg-caption">{col.header}</dt>
                      <dd className="text-right type-body-sm text-fg-heading">{cell(item, index, col)}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
          ))
        )}
      </div>

      {pagination && pagination.pages > 1 && (
        <div className="flex items-center justify-between gap-4 border-t border-line px-4 py-3 sm:px-5">
          <p className="type-caption text-fg-caption">
            Page <span className="text-fg-heading">{pagination.page}</span> of {pagination.pages}
            <span className="hidden sm:inline"> · {pagination.total} total</span>
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasPrevious}
              onClick={() => onPageChange?.(pagination.page - 1)}
            >
              <ChevronLeft /> Prev
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={!pagination.hasNext}
              onClick={() => onPageChange?.(pagination.page + 1)}
            >
              Next <ChevronRight />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
