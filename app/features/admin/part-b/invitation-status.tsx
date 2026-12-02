import { Badge, type BadgeTone } from "@/app/components/ui/badge";

/**
 * Invitation statuses. The shared StatusPill maps "pending" to "Pending extraction" (a
 * submission state), so invitations get their own labels here.
 */
const invitationStatuses: Record<string, { label: string; tone: BadgeTone }> = {
  pending: { label: "Pending", tone: "warning" },
  accepted: { label: "Accepted", tone: "success" },
  expired: { label: "Expired", tone: "neutral" },
  revoked: { label: "Revoked", tone: "error" },
};

export function InvitationStatus({ status }: { status: string }) {
  const match = invitationStatuses[status] ?? { label: status, tone: "neutral" as const };
  return (
    <Badge tone={match.tone} dot>
      {match.label}
    </Badge>
  );
}
