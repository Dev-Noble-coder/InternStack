"use client";

import React, { useState } from "react";
import { Mail, RotateCcw, Shield, Trash2, UserPlus } from "lucide-react";
import toast from "react-hot-toast";
import {
  useAdminInvitations,
  useCreateInvitation,
  useResendInvitation,
  useRevokeInvitation,
} from "@/app/hooks/useAdmin";
import { useAuthStore } from "@/app/stores/authStore";
import type { AdminInvitation } from "@/app/types/admin";
import { PageHeader } from "@/app/components/page-header";
import { DataTable, type Column } from "@/app/components/data-table";
import { Modal } from "@/app/components/modal";
import { ConfirmModal } from "@/app/components/action-dialogs";
import { EmptyState } from "@/app/components/empty-state";
import { StatusPill } from "@/app/components/status-pill";
import { Button } from "@/app/components/ui/button";
import { Card } from "@/app/components/ui/card";
import { Field } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { Select } from "@/app/components/ui/select";
import { Tabs } from "@/app/components/ui/tabs";
import { InvitationStatus } from "@/app/features/admin/part-b/invitation-status";
import { getApiError } from "@/app/lib/api-error";
import { formatDate, timeAgo } from "@/app/lib/format";

const tabs = [
  { id: "all", label: "All invitations" },
  { id: "pending", label: "Pending" },
  { id: "accepted", label: "Accepted" },
  { id: "expired", label: "Expired" },
  { id: "revoked", label: "Revoked" },
];

const roleOptions = [
  { value: "admin", label: "Admin (standard reviewer & listing manager)" },
  { value: "super_admin", label: "Super admin (full governance & invitations)" },
];

export default function AdminTeamPage() {
  const { user } = useAuthStore();
  const isSuperAdmin = user?.role === "super_admin";

  const [activeTab, setActiveTab] = useState<string>("all");
  const [page, setPage] = useState(1);

  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [revokeConfirmOpen, setRevokeConfirmOpen] = useState(false);
  const [selectedInvite, setSelectedInvite] = useState<AdminInvitation | null>(null);
  const [resendingId, setResendingId] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [role, setRole] = useState<"admin" | "super_admin">("admin");

  const { data: invitationsData, isLoading } = useAdminInvitations({
    page,
    limit: 15,
    status: activeTab === "all" ? undefined : activeTab,
  });

  const { mutateAsync: createInvite, isPending: isInviting } = useCreateInvitation();
  const { mutateAsync: resendInvite, isPending: isResending } = useResendInvitation();
  const { mutateAsync: revokeInvite, isPending: isRevoking } = useRevokeInvitation();

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter a valid email");
      return;
    }

    try {
      await createInvite({ email: email.trim(), role });
      toast.success("Invitation link sent to recipient email (72-hour validity)");
      setInviteModalOpen(false);
      setEmail("");
      setRole("admin");
    } catch (err: unknown) {
      toast.error(getApiError(err)?.message || "Failed to send invitation");
    }
  };

  const handleResend = async (id: string) => {
    setResendingId(id);
    try {
      await resendInvite(id);
      toast.success("Invitation resent with fresh 72-hour token");
    } catch (err: unknown) {
      toast.error(getApiError(err)?.message || "Failed to resend invitation");
    } finally {
      setResendingId(null);
    }
  };

  const handleRevokeConfirm = async () => {
    if (!selectedInvite) return;
    try {
      await revokeInvite(selectedInvite._id);
      toast.success("Invitation revoked");
      setRevokeConfirmOpen(false);
      setSelectedInvite(null);
    } catch (err: unknown) {
      toast.error(getApiError(err)?.message || "Failed to revoke invitation");
    }
  };

  const items = invitationsData?.items || [];
  const pagination = invitationsData?.pagination;

  const expiry = (inv: AdminInvitation) => {
    if (!inv.expiresAt) return "72h token";
    if (inv.status !== "pending") return formatDate(inv.expiresAt);
    const past = new Date(inv.expiresAt).getTime() < Date.now();
    return `${past ? "Expired" : "Expires"} ${timeAgo(inv.expiresAt)}`;
  };

  const actions = (inv: AdminInvitation) =>
    inv.status === "pending" ? (
      <div className="flex items-center justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handleResend(inv._id)}
          disabled={isResending}
          loading={resendingId === inv._id}
        >
          {resendingId !== inv._id && <RotateCcw />} Resend
        </Button>
        <Button
          variant="destructive-soft"
          size="sm"
          onClick={() => {
            setSelectedInvite(inv);
            setRevokeConfirmOpen(true);
          }}
        >
          <Trash2 /> Revoke
        </Button>
      </div>
    ) : null;

  const invitee = (inv: AdminInvitation) => (
    <div className="flex min-w-0 items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand ring-1 ring-line">
        <Mail className="size-4" />
      </span>
      <div className="min-w-0">
        <p className="truncate type-body-sm-semibold text-fg-heading">{inv.email}</p>
        <p className="truncate type-caption text-fg-caption">Invited {formatDate(inv.createdAt)}</p>
      </div>
    </div>
  );

  const columns: Column<AdminInvitation>[] = [
    { key: "email", header: "Invitee", render: invitee },
    { key: "role", header: "Role", render: (inv) => <StatusPill status={inv.role} /> },
    { key: "status", header: "Status", render: (inv) => <InvitationStatus status={inv.status} /> },
    {
      key: "expiresAt",
      header: "Expiry",
      render: (inv) => (
        <span
          className="type-body-sm text-fg-caption"
          title={inv.expiresAt ? new Date(inv.expiresAt).toLocaleString() : undefined}
        >
          {expiry(inv)}
        </span>
      ),
    },
    { key: "actions", header: <span className="sr-only">Actions</span>, align: "right", render: actions },
  ];

  if (!isSuperAdmin) {
    return (
      <div className="flex flex-col gap-6">
        <PageHeader eyebrow="Admin" title="Admin team" />
        <Card className="mx-auto w-full max-w-md">
          <EmptyState
            icon={<Shield />}
            title="Super admin authorization required"
            description="Only super administrators have permissions to issue admin invitations and manage team roles."
          />
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        title="Admin team"
        description="Invite new administrators, assign elevated roles, and monitor active invitation tokens."
        actions={
          <Button onClick={() => setInviteModalOpen(true)}>
            <UserPlus /> Invite admin
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={items}
        keyExtractor={(item) => item._id}
        isLoading={isLoading}
        emptyIcon={<Mail />}
        emptyTitle="No invitations found"
        emptyDescription="Send an invitation to onboard a new team member."
        pagination={pagination}
        onPageChange={(p) => setPage(p)}
        toolbar={
          <Tabs
            tabs={tabs}
            activeTab={activeTab}
            onChange={(tab) => {
              setActiveTab(tab);
              setPage(1);
            }}
          />
        }
        renderMobileCard={(inv) => (
          <div className="flex flex-col gap-3">
            {invitee(inv)}
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusPill status={inv.role} />
              <InvitationStatus status={inv.status} />
              <span className="type-caption text-fg-caption">{expiry(inv)}</span>
            </div>
            {inv.status === "pending" && <div className="border-t border-line pt-3">{actions(inv)}</div>}
          </div>
        )}
      />

      <Modal
        isOpen={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        maxWidth="md"
        title="Invite administrator"
        description="The recipient gets an activation email with a 72-hour token to set up their account."
        footer={
          <>
            <Button variant="outline" type="button" onClick={() => setInviteModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="invite-admin-form" loading={isInviting}>
              {!isInviting && <UserPlus />} Send invitation
            </Button>
          </>
        }
      >
        <form id="invite-admin-form" onSubmit={handleInviteSubmit} className="flex flex-col gap-4">
          <Field label="Recipient email address" htmlFor="invite-email" required>
            <Input
              id="invite-email"
              type="email"
              required
              icon={<Mail />}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@internstack.com.ng"
            />
          </Field>
          <Field
            label="Administrative role"
            htmlFor="invite-role"
            hint={
              role === "super_admin"
                ? "Super admins can invite and revoke other admins and deactivate accounts."
                : "Admins review submissions, manage listings and handle applications."
            }
          >
            <Select
              id="invite-role"
              value={role}
              onChange={(e) => setRole(e.target.value as "admin" | "super_admin")}
              options={roleOptions}
            />
          </Field>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={revokeConfirmOpen}
        onClose={() => {
          setRevokeConfirmOpen(false);
          setSelectedInvite(null);
        }}
        onConfirm={handleRevokeConfirm}
        title="Revoke admin invitation?"
        description={`Are you sure you want to invalidate the invitation sent to ${selectedInvite?.email}? The invite link will become unusable immediately.`}
        confirmLabel="Revoke invite"
        variant="danger"
        isLoading={isRevoking}
      />
    </div>
  );
}
