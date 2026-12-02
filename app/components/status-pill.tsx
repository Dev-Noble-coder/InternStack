import { Badge, type BadgeTone } from "@/app/components/ui/badge";

/** Every status the API returns, mapped to a label and a tone. Unknown ones show as-is. */
const statuses: Record<string, { label: string; tone: BadgeTone }> = {
  // Applications
  applied: { label: "Applied", tone: "info" },
  reviewed: { label: "Under review", tone: "purple" },
  under_review: { label: "Under review", tone: "purple" },
  accepted: { label: "Accepted", tone: "success" },
  rejected: { label: "Rejected", tone: "error" },
  withdrawn: { label: "Withdrawn", tone: "neutral" },
  "placement confirmed": { label: "Placement confirmed", tone: "amber" },
  placed: { label: "Placement confirmed", tone: "amber" },
  // Listings
  published: { label: "Published", tone: "success" },
  closed: { label: "Closed", tone: "warning" },
  expired: { label: "Expired", tone: "neutral" },
  // Submissions
  pending: { label: "Pending extraction", tone: "warning" },
  processing: { label: "Processing", tone: "info" },
  approved: { label: "Approved · live", tone: "success" },
  failed: { label: "Extraction failed", tone: "error" },
  // Users
  active: { label: "Active", tone: "success" },
  suspended: { label: "Suspended", tone: "warning" },
  deactivated: { label: "Deactivated", tone: "error" },
  super_admin: { label: "Super admin", tone: "amber" },
  admin: { label: "Admin", tone: "brand" },
  student: { label: "Student", tone: "neutral" },
  // Invitations
  revoked: { label: "Revoked", tone: "error" },
};

/** A colored pill for any status, role or state string from the API. */
export function StatusPill({ status, className }: { status: string; className?: string }) {
  const key = (status || "").toLowerCase().trim();
  const match = statuses[key] ?? {
    label: status ? status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, " ") : "Unknown",
    tone: "neutral" as const,
  };
  return (
    <Badge tone={match.tone} dot className={className}>
      {match.label}
    </Badge>
  );
}

/** Backwards-compatible name used across the pages. */
export const StatusBadge = StatusPill;
