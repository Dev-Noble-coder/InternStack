"use client";

import React, { useState } from "react";
import { Braces, FileText, X } from "lucide-react";
import { useAdminAuditLogs } from "@/app/hooks/useAdmin";
import type { AuditLog } from "@/app/types/admin";
import { PageHeader } from "@/app/components/page-header";
import { DataTable, type Column } from "@/app/components/data-table";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Field } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { Select } from "@/app/components/ui/select";
import { Avatar } from "@/app/components/ui/misc";
import {
  ActionBadge,
  AuditLogModal,
  LogTime,
  logActor,
} from "@/app/features/admin/part-b/audit-log-parts";
import { timeAgo, formatDateTime } from "@/app/lib/format";

const actionOptions = [
  "USER_SUSPENDED",
  "USER_REACTIVATED",
  "USER_DEACTIVATED",
  "PROFILE_FLAGGED",
  "COMPANY_CREATED",
  "LISTING_CREATED",
  "LISTING_CLOSED",
  "APPLICATION_REVIEWED",
  "APPLICATION_ACCEPTED",
  "APPLICATION_REJECTED",
  "PLACEMENT_CONFIRMED",
  "ADMIN_INVITED",
];

const targetTypeOptions = ["User", "Listing", "Company", "Application", "Submission", "Invitation"];

export default function AdminAuditLogsPage() {
  const [action, setAction] = useState("");
  const [targetType, setTargetType] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);

  const [inspectModalOpen, setInspectModalOpen] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);

  const { data: auditData, isLoading } = useAdminAuditLogs({
    page,
    limit: 20,
    action: action || undefined,
    targetType: targetType || undefined,
    from: from ? new Date(from).toISOString() : undefined,
    to: to ? new Date(to).toISOString() : undefined,
  });

  const openInspect = (log: AuditLog) => {
    setSelectedLog(log);
    setInspectModalOpen(true);
  };

  const hasFilters = !!(action || targetType || from || to);
  const clearFilters = () => {
    setAction("");
    setTargetType("");
    setFrom("");
    setTo("");
    setPage(1);
  };

  const items = auditData?.items || [];
  const pagination = auditData?.pagination;

  const actorCell = (log: AuditLog) => {
    const actor = logActor(log);
    return (
      <div className="flex min-w-0 items-center gap-3">
        <Avatar name={actor.name} className="size-8" />
        <div className="min-w-0">
          <p className="truncate type-body-sm-semibold text-fg-heading">{actor.name}</p>
          <p className="truncate type-caption text-fg-caption">{actor.email}</p>
        </div>
      </div>
    );
  };

  const targetCell = (log: AuditLog) => (
    <div className="flex min-w-0 flex-col gap-1">
      <Badge tone="outline">{log.targetType || "Resource"}</Badge>
      {log.targetId && (
        <span className="max-w-40 truncate font-mono type-caption text-fg-caption" title={log.targetId}>
          {log.targetId}
        </span>
      )}
    </div>
  );

  const inspectButton = (log: AuditLog) => (
    <Button
      variant="ghost"
      size="sm"
      onClick={(e) => {
        e.stopPropagation();
        openInspect(log);
      }}
    >
      <Braces /> Metadata
    </Button>
  );

  const columns: Column<AuditLog>[] = [
    { key: "action", header: "Action", render: (log) => <ActionBadge action={log.action} /> },
    { key: "performedBy", header: "Actor", render: actorCell },
    { key: "targetType", header: "Target", render: targetCell },
    { key: "timestamp", header: "When", render: (log) => <LogTime log={log} /> },
    { key: "actions", header: <span className="sr-only">Metadata</span>, align: "right", render: inspectButton },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        title="Audit trail"
        description="Immutable log of administrative operations, student profile flags, placement verifications, and user suspensions."
      />

      <DataTable
        columns={columns}
        data={items}
        keyExtractor={(item) => item._id}
        isLoading={isLoading}
        emptyIcon={<FileText />}
        emptyTitle="No audit records found"
        emptyDescription={
          hasFilters
            ? "No entries match these filters. Try widening the date range."
            : "System audit entries matching your criteria will appear here."
        }
        pagination={pagination}
        onPageChange={(p) => setPage(p)}
        onRowClick={openInspect}
        toolbar={
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Field label="Action" htmlFor="audit-action">
                <Select
                  id="audit-action"
                  value={action}
                  onChange={(e) => {
                    setAction(e.target.value);
                    setPage(1);
                  }}
                  placeholder="All actions"
                  options={actionOptions}
                />
              </Field>
              <Field label="Target type" htmlFor="audit-target">
                <Select
                  id="audit-target"
                  value={targetType}
                  onChange={(e) => {
                    setTargetType(e.target.value);
                    setPage(1);
                  }}
                  placeholder="All resource types"
                  options={targetTypeOptions}
                />
              </Field>
              <Field label="From" htmlFor="audit-from">
                <Input
                  id="audit-from"
                  type="date"
                  value={from}
                  max={to || undefined}
                  onChange={(e) => {
                    setFrom(e.target.value);
                    setPage(1);
                  }}
                />
              </Field>
              <Field label="To" htmlFor="audit-to">
                <Input
                  id="audit-to"
                  type="date"
                  value={to}
                  min={from || undefined}
                  onChange={(e) => {
                    setTo(e.target.value);
                    setPage(1);
                  }}
                />
              </Field>
            </div>
            {hasFilters && (
              <div className="flex justify-end">
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  <X /> Clear filters
                </Button>
              </div>
            )}
          </div>
        }
        renderMobileCard={(log) => {
          const actor = logActor(log);
          const time = log.timestamp || log.createdAt;
          return (
            <div className="flex flex-col gap-2.5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <ActionBadge action={log.action} />
                </div>
                <span className="shrink-0 type-caption text-fg-caption">{timeAgo(time)}</span>
              </div>
              <p className="type-body-sm text-fg-body">
                <span className="type-body-sm-semibold text-fg-heading">{actor.name}</span> on{" "}
                <span className="type-body-sm-medium text-fg-heading">{log.targetType || "Resource"}</span>
              </p>
              <p className="truncate font-mono type-caption text-fg-caption">{log.targetId}</p>
              <div className="flex items-center justify-between gap-3">
                <span className="type-caption text-fg-caption">{formatDateTime(time)}</span>
                {inspectButton(log)}
              </div>
            </div>
          );
        }}
      />

      {selectedLog && (
        <AuditLogModal
          log={selectedLog}
          isOpen={inspectModalOpen}
          onClose={() => {
            setInspectModalOpen(false);
            setSelectedLog(null);
          }}
        />
      )}
    </div>
  );
}
