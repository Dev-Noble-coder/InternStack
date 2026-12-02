"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Pagination } from "@/app/types/common";
import { Button } from "@/app/components/ui/button";

/** Previous / next controls for card lists that aren't in a DataTable. */
export function Pager({
  pagination,
  onPrevious,
  onNext,
}: {
  pagination?: Pagination;
  onPrevious: () => void;
  onNext: () => void;
}) {
  if (!pagination || pagination.pages <= 1) return null;
  return (
    <div className="flex items-center justify-between gap-4 sm:justify-center">
      <Button variant="outline" size="sm" onClick={onPrevious} disabled={!pagination.hasPrevious}>
        <ChevronLeft /> Previous
      </Button>
      <p className="type-caption text-fg-caption">
        Page <span className="text-fg-heading">{pagination.page}</span> of {pagination.pages}
      </p>
      <Button variant="outline" size="sm" onClick={onNext} disabled={!pagination.hasNext}>
        Next <ChevronRight />
      </Button>
    </div>
  );
}
