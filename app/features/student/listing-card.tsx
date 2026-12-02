"use client";

import Link from "next/link";
import { CalendarClock, MapPin, Send } from "lucide-react";
import type { Listing } from "@/app/types/listing";
import { cn } from "@/app/lib/utils";
import { Card } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Skeleton } from "@/app/components/ui/misc";
import { StatusPill } from "@/app/components/status-pill";
import { CompanyLogo } from "@/app/features/student/company-logo";

export function listingCompany(listing: Listing) {
  const company = typeof listing.companyId === "object" ? listing.companyId : undefined;
  return { name: company?.name || "Partner Company", logo: company?.logo };
}

export const workModeLabel: Record<string, string> = {
  remote: "Remote",
  onsite: "Onsite",
  hybrid: "Hybrid",
};

/**
 * An opening as a card: company, title, status, summary, chips and a 1-click apply button.
 * Pass `onView` to make the whole card open the details, or `viewHref` to link out.
 */
export function ListingCard({
  listing,
  onApply,
  applyDisabled,
  applying,
  onView,
  viewHref,
  showSkills = false,
}: {
  listing: Listing;
  onApply: () => void;
  /** Another application is in flight. */
  applyDisabled?: boolean;
  /** This card's application is in flight. */
  applying?: boolean;
  onView?: () => void;
  viewHref?: string;
  showSkills?: boolean;
}) {
  const company = listingCompany(listing);
  const skills = listing.skills ?? [];
  const location = listing.locations?.[0];

  return (
    <Card
      interactive
      onClick={onView}
      className={cn("flex min-w-0 flex-col p-5", onView && "cursor-pointer")}
    >
      <div className="flex items-start gap-3">
        <CompanyLogo name={company.name} logo={company.logo} />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 type-h4 text-fg-heading">{listing.title}</h3>
          <p className="mt-0.5 truncate type-caption text-fg-caption">{company.name}</p>
        </div>
        <StatusPill status={listing.status} className="hidden sm:inline-flex" />
      </div>

      {listing.description && (
        <p
          className={cn(
            "mt-4 type-body-sm text-fg-body",
            showSkills ? "line-clamp-3" : "line-clamp-2",
          )}
        >
          {listing.description}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {listing.workMode && (
          <Badge tone="brand">{workModeLabel[listing.workMode] ?? listing.workMode}</Badge>
        )}
        {location && (
          <Badge tone="outline">
            <MapPin />
            <span className="max-w-40 truncate">{location}</span>
          </Badge>
        )}
        {listing.internshipType && <Badge tone="neutral">{listing.internshipType}</Badge>}
      </div>

      {showSkills && skills.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {skills.slice(0, 3).map((skill, idx) => (
            <Badge key={`${skill}-${idx}`} tone="amber">
              {skill}
            </Badge>
          ))}
          {skills.length > 3 && <Badge tone="neutral">+{skills.length - 3}</Badge>}
        </div>
      )}

      <div className="mt-auto pt-5">
        <div
          className="flex items-center justify-between gap-3 border-t border-line pt-4"
          onClick={(e) => e.stopPropagation()}
        >
          <p className="flex min-w-0 items-center gap-1.5 type-caption text-fg-caption">
            <CalendarClock className="size-3.5 shrink-0" />
            <span className="truncate">
              {listing.applicationDeadline
                ? `Due ${new Date(listing.applicationDeadline).toLocaleDateString()}`
                : "Rolling"}
            </span>
          </p>
          <div className="flex shrink-0 items-center gap-1">
            {onView ? (
              <Button variant="ghost" size="sm" onClick={onView}>
                Details
              </Button>
            ) : viewHref ? (
              <Button variant="ghost" size="sm" asChild>
                <Link href={viewHref}>Details</Link>
              </Button>
            ) : null}
            <Button
              size="sm"
              onClick={onApply}
              disabled={applyDisabled}
              loading={applying}
            >
              {!applying && <Send />}
              1-Click Apply
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

export function ListingCardSkeleton() {
  return (
    <Card className="flex flex-col gap-4 p-5">
      <div className="flex items-center gap-3">
        <Skeleton className="size-11 rounded-xl" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
      </div>
      <div className="flex gap-2">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
      <div className="mt-2 flex items-center justify-between border-t border-line pt-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-28" />
      </div>
    </Card>
  );
}
