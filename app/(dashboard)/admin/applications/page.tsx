"use client";

import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import {
  Award,
  CheckCircle2,
  CheckSquare,
  ExternalLink,
  Eye,
  FileText,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  useAcceptApplication,
  useAdminApplication,
  useAdminApplications,
  useConfirmPlacement,
  useRejectApplication,
  useReviewApplication,
} from "@/app/hooks/useAdmin";
import { useDebounce } from "@/app/hooks/useDebounce";
import { PageHeader } from "@/app/components/page-header";
import { DataTable, type Column } from "@/app/components/data-table";
import { StatusPill } from "@/app/components/status-pill";
import { Modal } from "@/app/components/modal";
import { Tabs } from "@/app/components/ui/tabs";
import { Button } from "@/app/components/ui/button";
import { Field } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { Textarea } from "@/app/components/ui/textarea";
import { Avatar, Skeleton } from "@/app/components/ui/misc";
import type { Application } from "@/app/types/student";
import { apiErrorMessage } from "@/app/lib/api-error";
import { SearchInput } from "@/app/features/admin/part-a/search-input";
import { ScoreBreakdown, ScoreRing } from "@/app/features/admin/part-a/vetting-score";
import { applicationBucket } from "@/app/lib/applications";

const tabs = [
  { id: "all", label: "All" },
  { id: "applied", label: "New" },
  { id: "reviewed", label: "Under review" },
  { id: "accepted", label: "Accepted" },
  { id: "rejected", label: "Rejected" },
  { id: "withdrawn", label: "Withdrawn" },
];

function applicant(a: Application) {
  const student = typeof a.studentId === "object" ? a.studentId : null;
  return {
    name: student ? `${student.firstName} ${student.lastName}` : "Student",
    email: student?.email || "—",
  };
}

function position(a: Application) {
  const listing = typeof a.listingId === "object" ? a.listingId : null;
  const company = typeof a.companyId === "object" ? a.companyId : null;
  return { title: listing?.title || "Internship", company: company?.name || "Company" };
}

const appliedDate = (a: Application) => new Date(a.appliedAt || a.createdAt).toLocaleDateString();

export default function AdminApplicationsPage() {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  // Deep links: ?application=<id> opens one application; ?anomalies=<id,id,…> (from the
  // dashboard's placement warning) opens the first and steps through the rest. The dashboard
  // layout renders pages only in the browser, so reading the URL here is safe.
  const [flagged] = useState<string[]>(() => {
    if (typeof window === "undefined") return [];
    const raw = new URLSearchParams(window.location.search).get("anomalies") ?? "";
    return raw.split(",").map((id) => id.trim()).filter(Boolean);
  });
  const [selectedAppId, setSelectedAppId] = useState<string | null>(() => {
    if (typeof window === "undefined") return null;
    return new URLSearchParams(window.location.search).get("application") ?? flagged[0] ?? null;
  });
  const flaggedIndex = selectedAppId ? flagged.indexOf(selectedAppId) : -1;

  const debouncedSearch = useDebounce(search, 350);

  // Placement modal state
  const [placementModalOpen, setPlacementModalOpen] = useState(false);
  const [placementForm, setPlacementForm] = useState({
    startDate: "",
    endDate: "",
    note: "",
  });

  const { data: applicationsData, isLoading } = useAdminApplications({
    page,
    limit: 15,
    status: activeTab === "all" ? undefined : activeTab,
    search: debouncedSearch.trim() || undefined,
  });

  const { data: detailData, isLoading: isLoadingDetail } = useAdminApplication(selectedAppId || "");

  const { mutateAsync: reviewApp, isPending: isReviewing } = useReviewApplication();
  const { mutateAsync: acceptApp, isPending: isAccepting } = useAcceptApplication();
  const { mutateAsync: rejectApp, isPending: isRejecting } = useRejectApplication();
  const { mutateAsync: confirmPlacement, isPending: isConfirmingPlacement } = useConfirmPlacement();

  const handleReview = async () => {
    if (!selectedAppId) return;
    try {
      await reviewApp(selectedAppId);
      toast.success("Application marked as Under Review");
    } catch (err: unknown) {
      toast.error(apiErrorMessage(err, "Status update failed"));
    }
  };

  const handleAccept = async () => {
    if (!selectedAppId) return;
    try {
      await acceptApp(selectedAppId);
      toast.success("Candidate application accepted!");
    } catch (err: unknown) {
      toast.error(apiErrorMessage(err, "Status update failed"));
    }
  };

  const handleReject = async () => {
    if (!selectedAppId) return;
    try {
      await rejectApp(selectedAppId);
      toast.success("Application marked as not selected");
    } catch (err: unknown) {
      toast.error(apiErrorMessage(err, "Status update failed"));
    }
  };

  const handleConfirmPlacementSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedAppId) return;
    try {
      await confirmPlacement({
        id: selectedAppId,
        payload: placementForm,
      });
      toast.success("Student placement confirmed!");
      setPlacementModalOpen(false);
      setPlacementForm({ startDate: "", endDate: "", note: "" });
    } catch (err: unknown) {
      toast.error(apiErrorMessage(err, "Failed to confirm placement"));
    }
  };

  const items = applicationsData?.items || [];
  const pagination = applicationsData?.pagination;

  const columns: Column<Application>[] = [
    {
      key: "student",
      header: "Applicant",
      render: (a) => {
        const { name, email } = applicant(a);
        return (
          <div className="flex min-w-0 items-center gap-3">
            <Avatar name={name} />
            <div className="min-w-0">
              <p className="truncate type-body-sm-semibold text-fg-heading">{name}</p>
              <p className="truncate type-caption text-fg-caption">{email}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: "listing",
      header: "Position",
      render: (a) => {
        const { title, company } = position(a);
        return (
          <div className="min-w-0">
            <p className="truncate type-body-sm-medium text-fg-heading">{title}</p>
            <p className="truncate type-caption text-fg-caption">{company}</p>
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (a) => <StatusPill status={applicationBucket(a)} />,
    },
    {
      key: "appliedAt",
      header: "Applied",
      render: (a) => <span className="type-caption text-fg-caption">{appliedDate(a)}</span>,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      render: (a) => (
        <Button variant="outline" size="sm" onClick={() => setSelectedAppId(a._id)}>
          <Eye /> Vet
        </Button>
      ),
    },
  ];

  const renderMobileCard = (a: Application) => {
    const { name, email } = applicant(a);
    const { title, company } = position(a);
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <Avatar name={name} />
          <div className="min-w-0 flex-1">
            <p className="truncate type-body-sm-semibold text-fg-heading">{name}</p>
            <p className="truncate type-caption text-fg-caption">{email}</p>
          </div>
          <StatusPill status={applicationBucket(a)} />
        </div>
        <div className="rounded-xl bg-surface px-3 py-2">
          <p className="truncate type-body-sm-medium text-fg-heading">{title}</p>
          <p className="truncate type-caption text-fg-caption">
            {company} · Applied {appliedDate(a)}
          </p>
        </div>
        <Button variant="outline" size="sm" className="w-full" onClick={() => setSelectedAppId(a._id)}>
          <Eye /> Inspect & vet
        </Button>
      </div>
    );
  };

  const canReject = detailData?.status === "applied" || detailData?.status === "reviewed";
  const hasActions =
    !!detailData &&
    (detailData.status === "applied" ||
      detailData.status === "reviewed" ||
      (detailData.status === "accepted" && !detailData.placement?.confirmed));

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        title="Application vetting"
        description="Check eligibility, read the advisory vetting score, move applications through review and confirm placements."
      />

      {flagged.length > 0 && (
        <div className="flex flex-col gap-3 rounded-2xl border border-warning-500/30 bg-warning-100 px-4 py-3 sm:flex-row sm:items-center">
          <p className="min-w-0 flex-1 type-body-sm text-warning-700">
            <span className="type-body-sm-semibold">Reviewing {flagged.length} flagged placement{flagged.length === 1 ? "" : "s"}.</span>{" "}
            These are marked as confirmed placements but their status isn&apos;t accepted.
          </p>
          {flagged.length > 1 && (
            <Button
              variant="outline"
              size="sm"
              className="shrink-0 self-start sm:self-auto"
              onClick={() => setSelectedAppId(flagged[(flaggedIndex + 1) % flagged.length])}
            >
              {flaggedIndex >= 0 ? `Next flagged (${((flaggedIndex + 1) % flagged.length) + 1} of ${flagged.length})` : "Open first flagged"}
            </Button>
          )}
        </div>
      )}
      <DataTable
        columns={columns}
        data={items}
        keyExtractor={(a) => a._id}
        isLoading={isLoading}
        emptyIcon={<CheckSquare />}
        emptyTitle="No applications found"
        emptyDescription="There are no applications matching the selected criteria."
        pagination={pagination}
        onPageChange={(p) => setPage(p)}
        renderMobileCard={renderMobileCard}
        toolbar={
          <div className="flex flex-col gap-3">
            <SearchInput
              label="Search applications"
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Search name, email or matric number…"
            />
            <Tabs
              tabs={tabs.map((t) =>
                t.id === activeTab && pagination ? { ...t, count: pagination.total } : t,
              )}
              activeTab={activeTab}
              onChange={(tab) => {
                setActiveTab(tab);
                setPage(1);
              }}
            />
          </div>
        }
      />

      {/* Vetting & application detail */}
      {selectedAppId && (
        <Modal
          isOpen={!!selectedAppId}
          onClose={() => setSelectedAppId(null)}
          maxWidth="3xl"
          title="Application vetting"
          description={`Application ID: ${selectedAppId}`}
          footer={
            detailData && !isLoadingDetail ? (
              <>
                <Button variant="outline" onClick={() => setSelectedAppId(null)}>
                  Close
                </Button>
                {canReject && (
                  <Button variant="destructive-soft" onClick={handleReject} loading={isRejecting}>
                    {!isRejecting && <XCircle />} Reject
                  </Button>
                )}
                {detailData.status === "applied" && (
                  <Button variant="secondary" onClick={handleReview} loading={isReviewing}>
                    {!isReviewing && <Eye />} Mark under review
                  </Button>
                )}
                {detailData.status === "reviewed" && (
                  <Button onClick={handleAccept} loading={isAccepting}>
                    {!isAccepting && <CheckCircle2 />} Accept candidate
                  </Button>
                )}
                {detailData.status === "accepted" && !detailData.placement?.confirmed && (
                  <Button variant="accent" onClick={() => setPlacementModalOpen(true)}>
                    <Award /> Confirm placement
                  </Button>
                )}
              </>
            ) : undefined
          }
        >
          {isLoadingDetail || !detailData ? (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                <Skeleton className="size-12 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
              <Skeleton className="h-40 w-full rounded-2xl" />
            </div>
          ) : (
            <div className="space-y-5">
              {/* Applicant */}
              <section className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar
                    className="size-12"
                    name={`${detailData.studentId?.firstName ?? ""} ${detailData.studentId?.lastName ?? ""}`}
                    src={detailData.studentId?.profilePicture}
                  />
                  <div className="min-w-0">
                    <h3 className="truncate type-h4 text-fg-heading">
                      {detailData.studentId?.firstName} {detailData.studentId?.lastName}
                    </h3>
                    <p className="truncate type-caption text-fg-caption">{detailData.studentId?.email}</p>
                    {detailData.listingId?.title && (
                      <p className="truncate type-caption text-fg-body">
                        Applied for {detailData.listingId.title}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill status={applicationBucket(detailData)} />
                  {detailData.cvSnapshot?.url && (
                    <Button variant="outline" size="sm" asChild>
                      <a href={detailData.cvSnapshot.url} target="_blank" rel="noreferrer">
                        <FileText /> View CV <ExternalLink />
                      </a>
                    </Button>
                  )}
                </div>
              </section>

              {/* Vetting score */}
              <section className="rounded-2xl border border-line p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-2 text-amber-700 [&_svg]:size-4">
                  <Sparkles />
                  <h4 className="type-label text-fg-caption">Advisory vetting assessment</h4>
                </div>
                <div className="grid gap-6 md:grid-cols-[auto_1fr] md:items-center">
                  <ScoreRing score={detailData.vettingScore ?? 0} />
                  <ScoreBreakdown breakdown={detailData.vettingBreakdown} />
                </div>
              </section>

              {/* Workflow state */}
              {detailData.placement?.confirmed ? (
                <div className="flex items-start gap-2.5 rounded-xl bg-success-100 p-3.5 text-success-700 [&_svg]:size-4 [&_svg]:shrink-0">
                  <CheckCircle2 className="mt-0.5" />
                  <p className="type-body-sm-medium">
                    Placement confirmed and recorded in platform audit logs.
                  </p>
                </div>
              ) : (
                !hasActions && (
                  <p className="type-caption text-fg-caption">
                    No further workflow actions are available for this application.
                  </p>
                )
              )}
            </div>
          )}
        </Modal>
      )}

      {/* Confirm placement form */}
      <Modal
        isOpen={placementModalOpen}
        onClose={() => setPlacementModalOpen(false)}
        maxWidth="md"
        title="Confirm student placement"
        description="Officially record the placement with dates and onboarding instructions."
        footer={
          <>
            <Button variant="outline" type="button" onClick={() => setPlacementModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="confirm-placement-form" loading={isConfirmingPlacement}>
              {!isConfirmingPlacement && <Award />} Confirm & notify student
            </Button>
          </>
        }
      >
        <form id="confirm-placement-form" onSubmit={handleConfirmPlacementSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Start date" htmlFor="placement-start">
              <Input
                id="placement-start"
                type="date"
                value={placementForm.startDate}
                onChange={(e) => setPlacementForm({ ...placementForm, startDate: e.target.value })}
              />
            </Field>
            <Field label="End date" htmlFor="placement-end">
              <Input
                id="placement-end"
                type="date"
                value={placementForm.endDate}
                onChange={(e) => setPlacementForm({ ...placementForm, endDate: e.target.value })}
              />
            </Field>
          </div>
          <Field label="Notes & company instructions" htmlFor="placement-note">
            <Textarea
              id="placement-note"
              rows={3}
              value={placementForm.note}
              onChange={(e) => setPlacementForm({ ...placementForm, note: e.target.value })}
              placeholder="e.g. Report to HR at 9:00 AM on Monday, ask for Mr. Adewale..."
            />
          </Field>
        </form>
      </Modal>
    </div>
  );
}
