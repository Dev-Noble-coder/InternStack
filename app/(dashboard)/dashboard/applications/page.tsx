"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, CheckSquare, Clock, ExternalLink, FileText, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useStudentApplications, useWithdrawApplication } from "@/app/hooks/useStudent";
import type { Application } from "@/app/types/student";
import { PageHeader } from "@/app/components/page-header";
import { DataTable, type Column } from "@/app/components/data-table";
import { StatusPill } from "@/app/components/status-pill";
import { ConfirmModal } from "@/app/components/action-dialogs";
import { EmptyState } from "@/app/components/empty-state";
import { Button } from "@/app/components/ui/button";
import { Tabs } from "@/app/components/ui/tabs";
import { getApiError } from "@/app/lib/api-error";
import { CompanyLogo } from "@/app/features/student/company-logo";
import { useNow } from "@/app/features/student/use-now";
import { applicationBucket } from "@/app/lib/applications";

const tabs = [
  { id: "all", label: "All" },
  { id: "applied", label: "Applied" },
  { id: "reviewed", label: "Under review" },
  { id: "accepted", label: "Accepted / placed" },
  { id: "rejected", label: "Not selected" },
  { id: "withdrawn", label: "Withdrawn" },
];

function describe(app: Application, now: number) {
  const listing = typeof app.listingId === "object" ? app.listingId : null;
  const company = typeof app.companyId === "object" ? app.companyId : null;
  const appliedAt = new Date(app.appliedAt || app.createdAt);
  const elapsedHours = (now - appliedAt.getTime()) / (1000 * 60 * 60);
  return {
    listingTitle: listing?.title || "Internship Position",
    companyName: company?.name || "Company",
    companyLogo: company?.logo,
    appliedLabel: appliedAt.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    }),
    hoursRemaining: Math.max(0, Math.floor(24 - elapsedHours)),
    isEligibleForWithdrawal:
      app.canWithdraw ?? (["applied", "reviewed"].includes(app.status) && elapsedHours < 24),
  };
}

export default function StudentApplicationsPage() {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [page, setPage] = useState(1);
  const [selectedAppToWithdraw, setSelectedAppToWithdraw] = useState<Application | null>(null);
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const now = useNow();

  const { data: applicationsData, isLoading } = useStudentApplications({
    page,
    limit: 10,
    status: activeTab === "all" ? undefined : activeTab,
  });

  const { mutateAsync: withdrawApp, isPending: isWithdrawing } = useWithdrawApplication();

  const handleWithdrawConfirm = async () => {
    if (!selectedAppToWithdraw) return;
    try {
      await withdrawApp(selectedAppToWithdraw._id);
      toast.success("Application withdrawn successfully");
      setWithdrawModalOpen(false);
      setSelectedAppToWithdraw(null);
    } catch (err: unknown) {
      toast.error(getApiError(err).message || "Failed to withdraw application.");
    }
  };

  const askWithdraw = (app: Application) => {
    setSelectedAppToWithdraw(app);
    setWithdrawModalOpen(true);
  };

  const items = applicationsData?.items || [];
  const pagination = applicationsData?.pagination;

  const placementNote = (app: Application) =>
    app.placement?.confirmed ? (
      <div className="flex items-start gap-2 rounded-xl bg-success-100 px-3 py-2">
        <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success-500" />
        <div className="min-w-0">
          <p className="type-caption-medium text-success-700">Placement officially confirmed</p>
          {app.placement.startDate && (
            <p className="type-caption text-success-700">
              Start: {new Date(app.placement.startDate).toLocaleDateString()}
            </p>
          )}
          {app.placement.note && (
            <p className="type-caption text-success-700">Note: {app.placement.note}</p>
          )}
        </div>
      </div>
    ) : null;

  const cvLink = (app: Application) =>
    app.cvSnapshot?.url ? (
      <a
        href={app.cvSnapshot.url}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 type-caption-medium text-brand hover:underline"
      >
        <FileText className="size-3.5" />
        CV snapshot
        <ExternalLink className="size-3" />
      </a>
    ) : (
      <span className="type-caption text-fg-caption">—</span>
    );

  const withdrawAction = (app: Application) => {
    const info = describe(app, now);
    if (!info.isEligibleForWithdrawal) return null;
    return (
      <div className="flex items-center justify-end gap-2">
        <span className="type-caption text-amber-700">{info.hoursRemaining}h left</span>
        <Button variant="destructive-soft" size="sm" onClick={() => askWithdraw(app)}>
          <Trash2 />
          Withdraw
        </Button>
      </div>
    );
  };

  const columns: Column<Application>[] = [
    {
      key: "position",
      header: "Position",
      render: (app) => {
        const info = describe(app, now);
        return (
          <div className="flex min-w-0 items-center gap-3">
            <CompanyLogo name={info.companyName} logo={info.companyLogo} className="size-10" />
            <div className="min-w-0">
              <p className="truncate type-body-sm-semibold text-fg-heading">{info.listingTitle}</p>
              <p className="truncate type-caption text-fg-caption">{info.companyName}</p>
            </div>
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Status",
      render: (app) => (
        <div className="flex max-w-xs flex-col items-start gap-2">
          <StatusPill status={applicationBucket(app)} />
          {placementNote(app)}
        </div>
      ),
    },
    {
      key: "applied",
      header: "Applied",
      render: (app) => (
        <span className="whitespace-nowrap type-body-sm text-fg-body">
          {describe(app, now).appliedLabel}
        </span>
      ),
    },
    { key: "cv", header: "CV", render: (app) => cvLink(app) },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      render: (app) => withdrawAction(app),
    },
  ];

  const renderMobileCard = (app: Application) => {
    const info = describe(app, now);
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <CompanyLogo name={info.companyName} logo={info.companyLogo} className="size-10" />
          <div className="min-w-0 flex-1">
            <p className="type-body-sm-semibold text-fg-heading">{info.listingTitle}</p>
            <p className="truncate type-caption text-fg-caption">{info.companyName}</p>
          </div>
          <StatusPill status={applicationBucket(app)} />
        </div>
        {placementNote(app)}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="inline-flex items-center gap-1.5 type-caption text-fg-caption">
            <Clock className="size-3.5" />
            Applied {info.appliedLabel}
          </span>
          {app.cvSnapshot?.url && cvLink(app)}
        </div>
        {info.isEligibleForWithdrawal && (
          <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
            <span className="type-caption text-amber-700">
              {info.hoursRemaining}h left to withdraw
            </span>
            <Button variant="destructive-soft" size="sm" onClick={() => askWithdraw(app)}>
              <Trash2 />
              Withdraw
            </Button>
          </div>
        )}
      </div>
    );
  };

  const showEmpty = !isLoading && items.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Applications"
        title="My applications"
        description="Track your SIWES applications, review statuses, and verify confirmed placements. You can hold up to two active applications."
        actions={
          <Button asChild>
            <Link href="/dashboard/listings">Browse more openings</Link>
          </Button>
        }
      />

      {showEmpty ? (
        <div className="flex flex-col gap-4">
          <ApplicationsToolbar
            activeTab={activeTab}
            total={pagination?.total}
            onChange={(tab) => {
              setActiveTab(tab);
              setPage(1);
            }}
          />
          <div className="rounded-2xl border border-line bg-card shadow-card">
            <EmptyState
              icon={<CheckSquare />}
              title="No applications found"
              description="You haven't submitted applications in this category yet."
              action={
                <Button size="sm" className="mt-5" asChild>
                  <Link href="/dashboard/listings">Explore open placements</Link>
                </Button>
              }
            />
          </div>
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={items}
          keyExtractor={(app) => app._id}
          isLoading={isLoading}
          pagination={pagination}
          onPageChange={(p) => setPage(p)}
          renderMobileCard={renderMobileCard}
          toolbar={
            <ApplicationsToolbar
              activeTab={activeTab}
              total={pagination?.total}
              onChange={(tab) => {
                setActiveTab(tab);
                setPage(1);
              }}
            />
          }
        />
      )}

      <ConfirmModal
        isOpen={withdrawModalOpen}
        onClose={() => {
          setWithdrawModalOpen(false);
          setSelectedAppToWithdraw(null);
        }}
        onConfirm={handleWithdrawConfirm}
        title="Withdraw Application?"
        description="Are you sure you want to withdraw this application? This action will free up one of your two active application slots."
        confirmLabel="Yes, Withdraw"
        variant="danger"
        isLoading={isWithdrawing}
      />
    </div>
  );
}

function ApplicationsToolbar({
  activeTab,
  total,
  onChange,
}: {
  activeTab: string;
  total?: number;
  onChange: (tab: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Tabs tabs={tabs} activeTab={activeTab} onChange={onChange} />
      {total !== undefined && (
        <p className="hidden type-caption text-fg-caption sm:block">
          Total: <span className="type-caption-medium text-fg-heading">{total}</span> applications
        </p>
      )}
    </div>
  );
}
