"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import type { AuditLog } from "@/app/types/admin";
import { Badge, type BadgeTone } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Modal } from "@/app/components/modal";
import { DetailGrid, DetailItem, DetailSection } from "@/app/features/admin/part-b/detail";
import { formatDateTime, fullName, timeAgo } from "@/app/lib/format";

/** Positive actions green, restrictive ones red, everything else blue. */
export function actionTone(action: string): BadgeTone {
  if (["ACCEPTED", "CONFIRMED", "CREATED", "REACTIVATED"].some((w) => action.includes(w))) return "success";
  if (["SUSPENDED", "CLOSED", "FLAGGED", "REJECTED", "DEACTIVATED"].some((w) => action.includes(w)))
    return "error";
  return "info";
}

export function ActionBadge({ action }: { action: string }) {
  return (
    <Badge tone={actionTone(action)} className="max-w-full font-mono">
      <span className="truncate">{action}</span>
    </Badge>
  );
}

export function logTime(log: AuditLog) {
  return log.timestamp || log.createdAt;
}

function isoTime(log: AuditLog) {
  const date = new Date(logTime(log));
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

export function logActor(log: AuditLog) {
  const actor = typeof log.performedBy === "object" ? log.performedBy : null;
  return {
    name: actor ? fullName(actor) || "Admin" : "Admin",
    email: actor?.email || "System",
  };
}

/** The relative time with the absolute one under it. */
export function LogTime({ log }: { log: AuditLog }) {
  const time = logTime(log);
  return (
    <time dateTime={time} title={isoTime(log)} className="flex flex-col">
      <span className="type-body-sm-medium text-fg-heading">{timeAgo(time)}</span>
      <span className="type-caption text-fg-caption">{formatDateTime(time)}</span>
    </time>
  );
}

/** One log entry's context and its metadata as formatted JSON. */
export function AuditLogModal({
  log,
  isOpen,
  onClose,
}: {
  log: AuditLog;
  isOpen: boolean;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);
  const json = JSON.stringify(log.metadata || {}, null, 2);
  const actor = logActor(log);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked; nothing else to do.
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      maxWidth="lg"
      title="Audit log entry"
      description={`Log entry ID: ${log._id}`}
      footer={
        <Button variant="outline" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="flex flex-col gap-6">
        <DetailSection title="Context">
          <DetailGrid>
            <DetailItem label="Action" className="sm:col-span-2">
              <ActionBadge action={log.action} />
            </DetailItem>
            <DetailItem label="Performed by">
              {actor.name}
              <span className="block type-caption text-fg-caption">{actor.email}</span>
            </DetailItem>
            <DetailItem label="Target type">{log.targetType}</DetailItem>
            <DetailItem label="Target ID" mono>
              {log.targetId}
            </DetailItem>
            <DetailItem label="Timestamp" mono>
              {isoTime(log) ?? "—"}
            </DetailItem>
          </DetailGrid>
        </DetailSection>

        <DetailSection
          title="Metadata"
          action={
            <Button variant="ghost" size="sm" onClick={copy}>
              {copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy JSON"}
            </Button>
          }
        >
          <pre className="max-h-72 overflow-auto rounded-2xl border border-line bg-surface-2 p-4 font-mono type-caption text-fg-heading">
            {json}
          </pre>
        </DetailSection>
      </div>
    </Modal>
  );
}
