"use client";

import { Briefcase, ExternalLink, Pencil } from "lucide-react";
import { useAdminCompany } from "@/app/hooks/useAdmin";
import type { Company } from "@/app/types/listing";
import { Modal } from "@/app/components/modal";
import { Button } from "@/app/components/ui/button";
import { Skeleton } from "@/app/components/ui/misc";
import { EmptyState } from "@/app/components/empty-state";
import { StatusPill } from "@/app/components/status-pill";
import { CompanyLogo } from "@/app/features/admin/part-b/company-form";
import { DetailGrid, DetailItem, DetailSection } from "@/app/features/admin/part-b/detail";
import { formatDate } from "@/app/lib/format";

/** A company's details and its listings, fetched by id. */
export function CompanyDetailModal({
  company,
  onClose,
  onEdit,
}: {
  company: Company | null;
  onClose: () => void;
  onEdit: (company: Company) => void;
}) {
  const { data, isLoading } = useAdminCompany(company?._id ?? "");
  const detail = data ?? company;
  const listings = data?.listings ?? [];

  return (
    <Modal
      isOpen={!!company}
      onClose={onClose}
      maxWidth="2xl"
      title={detail?.name ?? "Company"}
      description={detail?.industry || "Partner company"}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {detail && (
            <Button onClick={() => onEdit(detail)}>
              <Pencil /> Edit company
            </Button>
          )}
        </>
      }
    >
      {detail && (
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <CompanyLogo name={detail.name} logo={detail.logo} className="size-14" />
            <div className="min-w-0">
              <p className="truncate type-h4 text-fg-heading">{detail.name}</p>
              {detail.website ? (
                <a
                  href={detail.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex max-w-full items-center gap-1 type-body-sm-medium text-brand hover:underline"
                >
                  <span className="truncate">{detail.website.replace(/^https?:\/\//, "")}</span>
                  <ExternalLink className="size-3.5 shrink-0" />
                </a>
              ) : (
                <p className="type-body-sm text-fg-caption">No website on file</p>
              )}
            </div>
          </div>

          <DetailSection title="Profile">
            <DetailGrid>
              <DetailItem label="Industry">{detail.industry || "—"}</DetailItem>
              <DetailItem label="Location">
                {detail.city ? `${detail.city}, ` : ""}
                {detail.state || "Nigeria"}
              </DetailItem>
              {detail.address && <DetailItem label="Address">{detail.address}</DetailItem>}
              <DetailItem label="Registered">{formatDate(detail.createdAt)}</DetailItem>
              <DetailItem label="Last updated">{formatDate(detail.updatedAt)}</DetailItem>
            </DetailGrid>
            {detail.description && (
              <p className="whitespace-pre-line type-body-sm text-fg-body">{detail.description}</p>
            )}
          </DetailSection>

          <DetailSection title={`Listings${isLoading ? "" : ` (${listings.length})`}`}>
            {isLoading ? (
              <div className="flex flex-col gap-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full rounded-xl" />
                ))}
              </div>
            ) : listings.length === 0 ? (
              <EmptyState
                className="rounded-2xl border border-dashed border-line py-8"
                icon={<Briefcase />}
                title="No listings yet"
                description="Listings created for this company will show up here."
              />
            ) : (
              <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
                {listings.map((listing) => (
                  <li
                    key={listing._id}
                    className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate type-body-sm-semibold text-fg-heading">{listing.title}</p>
                      <p className="type-caption text-fg-caption">
                        {[listing.workMode, listing.locations?.join(", "), `Posted ${formatDate(listing.createdAt)}`]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    </div>
                    <StatusPill status={listing.status} />
                  </li>
                ))}
              </ul>
            )}
          </DetailSection>
        </div>
      )}
    </Modal>
  );
}
