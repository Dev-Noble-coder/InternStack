"use client";

import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { CheckCircle2, ExternalLink, Eye, Globe, Inbox, PenLine, Sparkles, XCircle } from "lucide-react";
import {
  useAdminCompanies,
  useAdminSubmissions,
  useApproveSubmission,
  useRejectSubmission,
} from "@/app/hooks/useAdmin";
import { PageHeader } from "@/app/components/page-header";
import { DataTable, type Column } from "@/app/components/data-table";
import { StatusPill } from "@/app/components/status-pill";
import { Modal } from "@/app/components/modal";
import { Tabs } from "@/app/components/ui/tabs";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Field } from "@/app/components/ui/field";
import { Select } from "@/app/components/ui/select";
import { Textarea } from "@/app/components/ui/textarea";
import type { ListingSubmission } from "@/app/types/student";
import { apiErrorMessage } from "@/app/lib/api-error";

const tabs = [
  { id: "all", label: "All leads" },
  { id: "pending", label: "Pending" },
  { id: "processing", label: "Processing" },
  { id: "reviewed", label: "Ready for approval" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
];

function leadTitle(item: ListingSubmission) {
  return (
    item.extractedData?.title ||
    item.manualData?.title ||
    (item.sourceUrl ? item.sourceUrl.replace(/^https?:\/\//, "").slice(0, 32) + "..." : "Lead")
  );
}

const leadCompany = (item: ListingSubmission) =>
  item.extractedData?.companyName || item.manualData?.companyName || "Unknown";

function TypeBadge({ type }: { type: ListingSubmission["type"] }) {
  return type === "url" ? (
    <Badge tone="info">
      <Globe /> Web crawler
    </Badge>
  ) : (
    <Badge tone="neutral">
      <PenLine /> Manual lead
    </Badge>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <dt className="type-caption text-fg-caption">{label}</dt>
      <dd className="mt-0.5 break-words type-body-sm-semibold text-fg-heading">{value}</dd>
    </div>
  );
}

export default function AdminSubmissionsPage() {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [page, setPage] = useState(1);

  const [inspectModalOpen, setInspectModalOpen] = useState(false);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<ListingSubmission | null>(null);

  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [rejectNote, setRejectNote] = useState("");

  const { data: submissionsData, isLoading } = useAdminSubmissions({
    page,
    limit: 15,
    status: activeTab === "all" ? undefined : activeTab,
  });

  const { data: companiesData } = useAdminCompanies({ limit: 100 });
  const companies = companiesData?.items || [];

  const { mutateAsync: approveSub, isPending: isApproving } = useApproveSubmission();
  const { mutateAsync: rejectSub, isPending: isRejecting } = useRejectSubmission();

  const handleApprove = async () => {
    if (!selectedSubmission) return;
    if (!selectedCompanyId) {
      toast.error("Please select a registered company to assign this listing to");
      return;
    }

    try {
      await approveSub({
        id: selectedSubmission._id,
        payload: {
          companyId: selectedCompanyId,
        },
      });
      toast.success("Submission approved! Live listing has been generated.");
      setInspectModalOpen(false);
      setSelectedSubmission(null);
      setSelectedCompanyId("");
    } catch (err: unknown) {
      toast.error(apiErrorMessage(err, "Failed to approve submission"));
    }
  };

  const handleRejectConfirm = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedSubmission) return;

    try {
      await rejectSub({
        id: selectedSubmission._id,
        adminNote: rejectNote.trim() || undefined,
      });
      toast.success("Submission rejected");
      setRejectModalOpen(false);
      setInspectModalOpen(false);
      setSelectedSubmission(null);
      setRejectNote("");
    } catch (err: unknown) {
      toast.error(apiErrorMessage(err, "Failed to reject submission"));
    }
  };

  const openInspect = (sub: ListingSubmission) => {
    setSelectedSubmission(sub);
    setSelectedCompanyId("");
    setInspectModalOpen(true);
  };

  const items = submissionsData?.items || [];
  const pagination = submissionsData?.pagination;

  const columns: Column<ListingSubmission>[] = [
    {
      key: "title",
      header: "Lead",
      render: (item) => (
        <div className="min-w-0 max-w-sm">
          <p className="truncate type-body-sm-semibold text-fg-heading">{leadTitle(item)}</p>
          <p className="truncate type-caption text-fg-caption">{leadCompany(item)}</p>
        </div>
      ),
    },
    {
      key: "type",
      header: "Source",
      render: (item) => <TypeBadge type={item.type} />,
    },
    {
      key: "status",
      header: "Status",
      render: (item) => <StatusPill status={item.status} />,
    },
    {
      key: "createdAt",
      header: "Submitted",
      render: (item) => (
        <span className="type-caption text-fg-caption">{new Date(item.createdAt).toLocaleDateString()}</span>
      ),
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      render: (item) => (
        <Button variant="outline" size="sm" onClick={() => openInspect(item)}>
          <Eye /> Inspect
        </Button>
      ),
    },
  ];

  const renderMobileCard = (item: ListingSubmission) => (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate type-body-sm-semibold text-fg-heading">{leadTitle(item)}</p>
          <p className="truncate type-caption text-fg-caption">{leadCompany(item)}</p>
        </div>
        <StatusPill status={item.status} />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <TypeBadge type={item.type} />
        <span className="type-caption text-fg-caption">
          Submitted {new Date(item.createdAt).toLocaleDateString()}
        </span>
      </div>
      <Button variant="outline" size="sm" className="w-full" onClick={() => openInspect(item)}>
        <Eye /> Inspect lead
      </Button>
    </div>
  );

  const description =
    selectedSubmission?.extractedData?.description || selectedSubmission?.manualData?.description;
  const location = selectedSubmission?.extractedData?.location || selectedSubmission?.manualData?.location;
  const deadline = selectedSubmission?.extractedData?.deadline || selectedSubmission?.manualData?.deadline;
  const canDecide =
    !!selectedSubmission && selectedSubmission.status !== "approved";
  const canReject = canDecide && selectedSubmission?.status !== "rejected";

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        title="Submissions queue"
        description="Leads gathered by the web crawler and contributed by students. Approve a lead to turn it into a live listing."
      />

      <DataTable
        columns={columns}
        data={items}
        keyExtractor={(item) => item._id}
        isLoading={isLoading}
        emptyIcon={<Inbox />}
        emptyTitle="No submissions in queue"
        emptyDescription="When new leads are scraped or submitted by students, they will appear here."
        pagination={pagination}
        onPageChange={(p) => setPage(p)}
        renderMobileCard={renderMobileCard}
        toolbar={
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
        }
      />

      {/* Inspect & approve */}
      {selectedSubmission && (
        <Modal
          isOpen={inspectModalOpen}
          onClose={() => {
            setInspectModalOpen(false);
            setSelectedSubmission(null);
          }}
          maxWidth="2xl"
          title="Inspect internship lead"
          description={`Submission ID: ${selectedSubmission._id}`}
          footer={
            <>
              {canReject && (
                <Button
                  variant="destructive-soft"
                  className="sm:mr-auto"
                  onClick={() => setRejectModalOpen(true)}
                >
                  <XCircle /> Reject lead
                </Button>
              )}
              <Button variant="outline" onClick={() => setInspectModalOpen(false)}>
                Close
              </Button>
              {canDecide && (
                <Button
                  onClick={handleApprove}
                  loading={isApproving}
                  disabled={!selectedCompanyId}
                >
                  {!isApproving && <CheckCircle2 />} Approve & publish
                </Button>
              )}
            </>
          }
        >
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface px-4 py-3">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={selectedSubmission.status} />
                <TypeBadge type={selectedSubmission.type} />
              </div>
              {selectedSubmission.sourceUrl && (
                <Button variant="link" size="sm" asChild>
                  <a href={selectedSubmission.sourceUrl} target="_blank" rel="noreferrer">
                    <Globe /> Open source link <ExternalLink />
                  </a>
                </Button>
              )}
            </div>

            <section className="space-y-4">
              <h4 className="type-label text-fg-caption">Extracted details</h4>
              <dl className="grid gap-4 sm:grid-cols-2">
                <Detail
                  label="Position title"
                  value={
                    selectedSubmission.extractedData?.title ||
                    selectedSubmission.manualData?.title ||
                    "Untitled Lead"
                  }
                />
                <Detail
                  label="Employer / company"
                  value={
                    selectedSubmission.extractedData?.companyName ||
                    selectedSubmission.manualData?.companyName ||
                    "Not specified"
                  }
                />
                {location && <Detail label="Location" value={location} />}
                {deadline && <Detail label="Deadline" value={new Date(deadline).toLocaleDateString()} />}
              </dl>
              {description && (
                <div>
                  <p className="mb-1.5 type-caption text-fg-caption">Description</p>
                  <p className="max-h-48 overflow-y-auto rounded-xl bg-surface p-3.5 type-body-sm whitespace-pre-line text-fg-body">
                    {description}
                  </p>
                </div>
              )}
            </section>

            {canDecide && (
              <section className="space-y-3 rounded-2xl border border-amber-100 bg-amber-50 p-4">
                <div className="flex items-center gap-2 text-amber-700 [&_svg]:size-4">
                  <Sparkles />
                  <h4 className="type-label text-amber-700">Convert to live listing</h4>
                </div>
                <Field label="Assign to company" htmlFor="submission-company" required>
                  <Select
                    id="submission-company"
                    required
                    value={selectedCompanyId}
                    onChange={(e) => setSelectedCompanyId(e.target.value)}
                    placeholder="Select registered partner company..."
                    options={companies.map((c) => ({ value: c._id, label: c.name }))}
                  />
                </Field>
              </section>
            )}
          </div>
        </Modal>
      )}

      {/* Reject with note */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        maxWidth="md"
        title="Reject submission"
        description="Optionally give a reason for rejecting this lead."
        footer={
          <>
            <Button variant="outline" type="button" onClick={() => setRejectModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" type="submit" form="reject-submission-form" loading={isRejecting}>
              {!isRejecting && <XCircle />} Confirm rejection
            </Button>
          </>
        }
      >
        <form id="reject-submission-form" onSubmit={handleRejectConfirm}>
          <Field label="Admin note" htmlFor="reject-note">
            <Textarea
              id="reject-note"
              rows={3}
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="e.g. Duplicate link, expired role, or incomplete requirements..."
            />
          </Field>
        </form>
      </Modal>
    </div>
  );
}
