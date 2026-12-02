"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Briefcase, CheckCircle2, MapPin, Search, Send } from "lucide-react";
import { useListings, useApplyToListing } from "@/app/hooks/useListings";
import { useDebounce } from "@/app/hooks/useDebounce";
import type { Listing } from "@/app/types/listing";
import { PageHeader } from "@/app/components/page-header";
import { StatusPill } from "@/app/components/status-pill";
import { Modal } from "@/app/components/modal";
import { SuccessModal, FailureModal } from "@/app/components/action-dialogs";
import { EmptyState } from "@/app/components/empty-state";
import { Button } from "@/app/components/ui/button";
import { Card } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Input } from "@/app/components/ui/input";
import { Tabs } from "@/app/components/ui/tabs";
import { getApiError } from "@/app/lib/api-error";
import { Pager } from "@/app/features/student/pager";
import {
  ListingCard,
  ListingCardSkeleton,
  listingCompany,
  workModeLabel,
} from "@/app/features/student/listing-card";

const workModeTabs = [
  { id: "all", label: "All" },
  { id: "remote", label: "Remote" },
  { id: "onsite", label: "Onsite" },
  { id: "hybrid", label: "Hybrid" },
];

/**
 * `?search=` and `?location=` from the landing page's search bar. The dashboard layout only
 * renders pages in the browser (after auth loads), so reading the URL here is safe.
 */
function initialFilters() {
  if (typeof window === "undefined") return { search: "", location: "", workMode: "all" };
  const params = new URLSearchParams(window.location.search);
  const location = params.get("location") ?? "";
  const remote = location.toLowerCase() === "remote";
  return {
    search: params.get("search") ?? "",
    location: remote ? "" : location,
    workMode: remote ? "remote" : "all",
  };
}

export default function StudentListingsPage() {
  const [initial] = useState(initialFilters);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState(initial.search);
  const [locationTerm, setLocationTerm] = useState(initial.location);
  const [activeWorkMode, setActiveWorkMode] = useState<string>(initial.workMode);

  const debouncedSearch = useDebounce(searchTerm, 350);
  const debouncedLocation = useDebounce(locationTerm, 350);

  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [failureModalData, setFailureModalData] = useState<{
    isOpen: boolean;
    title?: string;
    message: string;
    code?: string;
  }>({
    isOpen: false,
    message: "",
  });

  const { data: listingsData, isLoading } = useListings({
    page,
    limit: 12,
    search: debouncedSearch.trim() || undefined,
    location: debouncedLocation.trim() || undefined,
    workMode: activeWorkMode === "all" ? undefined : activeWorkMode,
  });

  const { mutateAsync: applyToListing, isPending: isApplying } = useApplyToListing();

  const handleWorkModeChange = (mode: string) => {
    setActiveWorkMode(mode);
    setPage(1);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const handleLocationChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocationTerm(e.target.value);
    setPage(1);
  };

  const clearFilters = () => {
    setActiveWorkMode("all");
    setSearchTerm("");
    setLocationTerm("");
    setPage(1);
  };

  const openDetails = (listing: Listing) => {
    setSelectedListing(listing);
    setDetailsModalOpen(true);
  };

  const handleApply = async (listing: Listing) => {
    try {
      setSelectedListing(listing);
      await applyToListing(listing._id);
      setDetailsModalOpen(false);
      setSuccessModalOpen(true);
    } catch (err: unknown) {
      const errRes = getApiError(err);
      const message =
        errRes.message ||
        "Could not submit application. Please check your active application limit (max 2) or complete your profile.";
      const code = errRes.code || "APPLICATION_FAILED";

      setFailureModalData({
        isOpen: true,
        title: "Application Notice",
        message,
        code,
      });
    }
  };

  const items = listingsData?.items || [];
  const pagination = listingsData?.pagination;
  const selectedCompany = selectedListing ? listingCompany(selectedListing) : null;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Opportunities"
        title="Find internships & SIWES placements"
        description="Discover verified industrial training openings from vetted Nigerian employers."
        actions={
          <Button variant="outline" asChild>
            <Link href="/dashboard/submissions">
              <Send />
              Submit a lead
            </Link>
          </Button>
        }
      />

      {/* Search and filters */}
      <Card className="flex flex-col gap-3 p-4">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="flex-1">
            <Input
              type="search"
              aria-label="Search listings"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search by job title, keywords, or company..."
              icon={<Search />}
            />
          </div>
          <div className="md:w-64">
            <Input
              type="text"
              aria-label="Filter by location"
              value={locationTerm}
              onChange={handleLocationChange}
              placeholder="Filter by state / city..."
              icon={<MapPin />}
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs tabs={workModeTabs} activeTab={activeWorkMode} onChange={handleWorkModeChange} />
          {pagination && (
            <p className="type-caption text-fg-caption">
              <span className="type-caption-medium text-fg-heading">{pagination.total}</span>{" "}
              openings available
            </p>
          )}
        </div>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ListingCardSkeleton key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Briefcase />}
            title="No internships found"
            description="Try adjusting your search terms, work mode filter, or location."
            actionLabel="Clear all filters"
            onAction={clearFilters}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((listing) => (
            <ListingCard
              key={listing._id}
              listing={listing}
              showSkills
              onView={() => openDetails(listing)}
              onApply={() => handleApply(listing)}
              applyDisabled={isApplying}
              applying={isApplying && selectedListing?._id === listing._id}
            />
          ))}
        </div>
      )}

      <Pager
        pagination={pagination}
        onPrevious={() => setPage((p) => Math.max(1, p - 1))}
        onNext={() => setPage((p) => p + 1)}
      />

      {selectedListing && selectedCompany && (
        <Modal
          isOpen={detailsModalOpen}
          onClose={() => setDetailsModalOpen(false)}
          maxWidth="2xl"
          title={selectedListing.title}
          description={
            typeof selectedListing.companyId === "object"
              ? selectedListing.companyId.name
              : "Company Opportunity"
          }
          footer={
            <>
              <Button variant="outline" onClick={() => setDetailsModalOpen(false)}>
                Close
              </Button>
              <Button onClick={() => handleApply(selectedListing)} loading={isApplying}>
                {!isApplying && <Send />}
                Submit 1-Click Application
              </Button>
            </>
          }
        >
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-2">
              <StatusPill status={selectedListing.status} />
              {selectedListing.workMode && (
                <Badge tone="brand">
                  {workModeLabel[selectedListing.workMode] ?? selectedListing.workMode}
                </Badge>
              )}
              {selectedListing.internshipType && (
                <Badge tone="neutral">{selectedListing.internshipType}</Badge>
              )}
              {selectedListing.locations && selectedListing.locations.length > 0 && (
                <Badge tone="outline" className="max-w-full whitespace-normal">
                  <MapPin />
                  {selectedListing.locations.join(", ")}
                </Badge>
              )}
            </div>

            <section>
              <h4 className="mb-2 type-label text-fg-caption">Job overview</h4>
              <p className="type-body-sm whitespace-pre-line text-fg-body">
                {selectedListing.description}
              </p>
            </section>

            {selectedListing.requirements && selectedListing.requirements.length > 0 && (
              <section>
                <h4 className="mb-2 type-label text-fg-caption">Key requirements</h4>
                <ul className="flex flex-col gap-2">
                  {selectedListing.requirements.map((req, i) => (
                    <li key={i} className="flex items-start gap-2 type-body-sm text-fg-body">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success-500" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {selectedListing.skills && selectedListing.skills.length > 0 && (
              <section>
                <h4 className="mb-2 type-label text-fg-caption">Skills &amp; tools</h4>
                <div className="flex flex-wrap gap-1.5">
                  {selectedListing.skills.map((skill, i) => (
                    <Badge key={i} tone="amber">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </section>
            )}

            <dl className="grid grid-cols-2 gap-4 rounded-xl border border-line bg-surface p-4">
              <div>
                <dt className="type-caption text-fg-caption">Application deadline</dt>
                <dd className="mt-0.5 type-body-sm-semibold text-fg-heading">
                  {selectedListing.applicationDeadline
                    ? new Date(selectedListing.applicationDeadline).toLocaleDateString()
                    : "Rolling admission"}
                </dd>
              </div>
              <div>
                <dt className="type-caption text-fg-caption">Openings</dt>
                <dd className="mt-0.5 type-body-sm-semibold text-fg-heading">
                  {selectedListing.openings ?? 1} slot available
                </dd>
              </div>
            </dl>
          </div>
        </Modal>
      )}

      <SuccessModal
        isOpen={successModalOpen}
        onClose={() => setSuccessModalOpen(false)}
        title="Application Submitted!"
        message={`Your application for "${selectedListing?.title}" was successfully created. A snapshot of your current CV has been attached.`}
        actionLabel="Go to My Applications"
        onAction={() => {
          setSuccessModalOpen(false);
          window.location.href = "/dashboard/applications";
        }}
      />

      <FailureModal
        isOpen={failureModalData.isOpen}
        onClose={() => setFailureModalData((prev) => ({ ...prev, isOpen: false }))}
        title={failureModalData.title}
        message={failureModalData.message}
        errorCode={failureModalData.code}
      />
    </div>
  );
}
