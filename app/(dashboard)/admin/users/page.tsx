"use client";

import React, { useState } from "react";
import { Ban, Eye, Flag, Search, UserCheck, Users, UserX } from "lucide-react";
import toast from "react-hot-toast";
import {
  useAdminUsers,
  useSuspendUser,
  useReactivateUser,
  useDeactivateUser,
  useAdminStudentProfile,
  useFlagStudentProfile,
} from "@/app/hooks/useAdmin";
import { useDebounce } from "@/app/hooks/useDebounce";
import { useAuthStore } from "@/app/stores/authStore";
import type { User } from "@/app/types/auth";
import { PageHeader } from "@/app/components/page-header";
import { DataTable, type Column } from "@/app/components/data-table";
import { Modal } from "@/app/components/modal";
import { ConfirmModal } from "@/app/components/action-dialogs";
import { StatusPill } from "@/app/components/status-pill";
import { Button } from "@/app/components/ui/button";
import { Field } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { Select } from "@/app/components/ui/select";
import { Textarea } from "@/app/components/ui/textarea";
import { Tabs } from "@/app/components/ui/tabs";
import { Avatar } from "@/app/components/ui/misc";
import { UserDetailModal } from "@/app/features/admin/part-b/user-detail-modal";
import { getApiError } from "@/app/lib/api-error";
import { formatDate, fullName } from "@/app/lib/format";

const tabs = [
  { id: "all", label: "All users" },
  { id: "student", label: "Students" },
  { id: "admin", label: "Admins" },
  { id: "super_admin", label: "Super admins" },
];

const statusOptions = [
  { value: "active", label: "Active" },
  { value: "suspended", label: "Suspended" },
  { value: "deactivated", label: "Deactivated" },
];

export default function AdminUsersPage() {
  const { user: currentUser } = useAuthStore();
  const isSuperAdmin = currentUser?.role === "super_admin";

  const [roleTab, setRoleTab] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 350);

  // Action modals
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [detailUser, setDetailUser] = useState<User | null>(null);
  const [flagModalOpen, setFlagModalOpen] = useState(false);
  const [flagReason, setFlagReason] = useState("");
  const [suspendConfirmOpen, setSuspendConfirmOpen] = useState(false);
  const [reactivateConfirmOpen, setReactivateConfirmOpen] = useState(false);
  const [deactivateConfirmOpen, setDeactivateConfirmOpen] = useState(false);

  // The student profile is only fetched for students.
  const viewProfileId = detailUser?.role === "student" ? detailUser.id : null;

  const { data: usersData, isLoading } = useAdminUsers({
    page,
    limit: 15,
    role: roleTab === "all" ? undefined : roleTab,
    status: statusFilter || undefined,
    search: debouncedSearch.trim() || undefined,
  });

  const { data: studentProfile, isLoading: isLoadingProfile } = useAdminStudentProfile(viewProfileId || "");

  const { mutateAsync: suspendUser, isPending: isSuspending } = useSuspendUser();
  const { mutateAsync: reactivateUser, isPending: isReactivating } = useReactivateUser();
  const { mutateAsync: deactivateUser, isPending: isDeactivating } = useDeactivateUser();
  const { mutateAsync: flagProfile, isPending: isFlagging } = useFlagStudentProfile();

  const handleSuspend = async () => {
    if (!selectedUser) return;
    try {
      await suspendUser(selectedUser.id);
      toast.success(`User ${selectedUser.firstName} suspended`);
      setSuspendConfirmOpen(false);
      setSelectedUser(null);
    } catch (err: unknown) {
      toast.error(getApiError(err)?.message || "Failed to suspend user");
    }
  };

  const handleReactivate = async () => {
    if (!selectedUser) return;
    try {
      await reactivateUser(selectedUser.id);
      toast.success(`User ${selectedUser.firstName} reactivated`);
      setReactivateConfirmOpen(false);
      setSelectedUser(null);
    } catch (err: unknown) {
      toast.error(getApiError(err)?.message || "Failed to reactivate user");
    }
  };

  const handleDeactivate = async () => {
    if (!selectedUser) return;
    try {
      await deactivateUser(selectedUser.id);
      toast.success(`User ${selectedUser.firstName} deactivated`);
      setDeactivateConfirmOpen(false);
      setSelectedUser(null);
    } catch (err: unknown) {
      toast.error(getApiError(err)?.message || "Failed to deactivate user");
    }
  };

  const handleFlagSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    try {
      await flagProfile({
        id: selectedUser.id,
        reason: flagReason.trim() || undefined,
      });
      toast.success("Student profile flagged. Notification sent to student.");
      setFlagModalOpen(false);
      setSelectedUser(null);
      setFlagReason("");
    } catch (err: unknown) {
      toast.error(getApiError(err)?.message || "Failed to flag profile");
    }
  };

  const startFlag = (u: User) => {
    setDetailUser(null);
    setSelectedUser(u);
    setFlagModalOpen(true);
  };
  const startSuspend = (u: User) => {
    setDetailUser(null);
    setSelectedUser(u);
    setSuspendConfirmOpen(true);
  };
  const startReactivate = (u: User) => {
    setDetailUser(null);
    setSelectedUser(u);
    setReactivateConfirmOpen(true);
  };
  const startDeactivate = (u: User) => {
    setDetailUser(null);
    setSelectedUser(u);
    setDeactivateConfirmOpen(true);
  };

  const items = usersData?.items || [];
  const pagination = usersData?.pagination;
  const hasFilters = !!debouncedSearch.trim() || !!statusFilter || roleTab !== "all";

  /** Row actions; clicks don't bubble to the row (which opens the detail view). */
  const rowActions = (u: User) => {
    const stop =
      (fn: (u: User) => void) =>
      (e: React.MouseEvent) => {
        e.stopPropagation();
        fn(u);
      };
    return (
      <div className="flex items-center justify-end gap-1">
        <Button variant="ghost" size="icon-sm" title="View details" aria-label="View details" onClick={stop(setDetailUser)}>
          <Eye />
        </Button>
        {u.role === "student" && (
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-amber-700 hover:bg-amber-50 hover:text-amber-700"
            title="Flag profile or CV issue"
            aria-label="Flag profile or CV issue"
            onClick={stop(startFlag)}
          >
            <Flag />
          </Button>
        )}
        {u.status === "active" ? (
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-warning-700 hover:bg-warning-100 hover:text-warning-700"
            title="Suspend user"
            aria-label="Suspend user"
            onClick={stop(startSuspend)}
          >
            <UserX />
          </Button>
        ) : (
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-success-700 hover:bg-success-100 hover:text-success-700"
            title="Reactivate user"
            aria-label="Reactivate user"
            onClick={stop(startReactivate)}
          >
            <UserCheck />
          </Button>
        )}
        {isSuperAdmin && u.status !== "deactivated" && (
          <Button
            variant="destructive-soft"
            size="icon-sm"
            title="Deactivate account"
            aria-label="Deactivate account"
            onClick={stop(startDeactivate)}
          >
            <Ban />
          </Button>
        )}
      </div>
    );
  };

  const person = (u: User) => (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar name={fullName(u) || u.email} src={u.profilePicture} />
      <div className="min-w-0">
        <p className="truncate type-body-sm-semibold text-fg-heading">
          {u.firstName} {u.lastName}
        </p>
        <p className="truncate type-caption text-fg-caption">{u.email}</p>
      </div>
    </div>
  );

  const columns: Column<User>[] = [
    { key: "name", header: "User", render: person },
    { key: "role", header: "Role", render: (u) => <StatusPill status={u.role} /> },
    { key: "status", header: "Status", render: (u) => <StatusPill status={u.status} /> },
    {
      key: "createdAt",
      header: "Joined",
      render: (u) => <span className="type-body-sm text-fg-caption">{formatDate(u.createdAt)}</span>,
    },
    { key: "actions", header: <span className="sr-only">Actions</span>, align: "right", render: rowActions },
  ];

  const detailFooter = detailUser && (
    <>
      {detailUser.role === "student" && (
        <Button variant="outline" onClick={() => startFlag(detailUser)}>
          <Flag /> Flag profile
        </Button>
      )}
      {detailUser.status === "active" ? (
        <Button variant="outline" onClick={() => startSuspend(detailUser)}>
          <UserX /> Suspend
        </Button>
      ) : (
        <Button variant="secondary" onClick={() => startReactivate(detailUser)}>
          <UserCheck /> Reactivate
        </Button>
      )}
      {isSuperAdmin && detailUser.status !== "deactivated" && (
        <Button variant="destructive-soft" onClick={() => startDeactivate(detailUser)}>
          <Ban /> Deactivate
        </Button>
      )}
    </>
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        title="Users & students"
        description="Inspect student academic profiles, manage admin team access, suspend abusive accounts, and flag profile or CV defects."
      />

      <DataTable
        columns={columns}
        data={items}
        keyExtractor={(item) => item.id || item.email}
        isLoading={isLoading}
        emptyIcon={<Users />}
        emptyTitle="No users found"
        emptyDescription={
          hasFilters ? "No users match the search criteria." : "Registered users will appear here."
        }
        pagination={pagination}
        onPageChange={(p) => setPage(p)}
        onRowClick={(u) => setDetailUser(u)}
        toolbar={
          <div className="flex flex-col gap-3">
            <Tabs
              tabs={tabs}
              activeTab={roleTab}
              onChange={(tab) => {
                setRoleTab(tab);
                setPage(1);
              }}
            />
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="min-w-0 flex-1">
                <Input
                  icon={<Search />}
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search by name, email, matric number or institution..."
                  aria-label="Search users"
                />
              </div>
              <div className="sm:w-48">
                <Select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setPage(1);
                  }}
                  placeholder="All statuses"
                  options={statusOptions}
                />
              </div>
            </div>
          </div>
        }
        renderMobileCard={(u) => (
          <div className="flex flex-col gap-3">
            {person(u)}
            <div className="flex flex-wrap items-center gap-1.5">
              <StatusPill status={u.role} />
              <StatusPill status={u.status} />
              <span className="type-caption text-fg-caption">Joined {formatDate(u.createdAt)}</span>
            </div>
            <div className="border-t border-line pt-2">{rowActions(u)}</div>
          </div>
        )}
      />

      {/* User detail / student profile */}
      <UserDetailModal
        user={detailUser}
        onClose={() => setDetailUser(null)}
        profile={studentProfile}
        isLoadingProfile={isLoadingProfile}
        footer={detailFooter}
      />

      {/* Flag profile */}
      <Modal
        isOpen={flagModalOpen}
        onClose={() => {
          setFlagModalOpen(false);
          setSelectedUser(null);
        }}
        maxWidth="md"
        title="Flag student profile / CV issue"
        description={`Send a notification and email to ${selectedUser?.firstName} explaining required corrections.`}
        footer={
          <>
            <Button variant="outline" type="button" onClick={() => setFlagModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="accent" type="submit" form="flag-profile-form" loading={isFlagging}>
              {!isFlagging && <Flag />} Send flag notice
            </Button>
          </>
        }
      >
        <form id="flag-profile-form" onSubmit={handleFlagSubmit}>
          <Field label="Correction notice / reason" htmlFor="flag-reason" required>
            <Textarea
              id="flag-reason"
              required
              rows={3}
              value={flagReason}
              onChange={(e) => setFlagReason(e.target.value)}
              placeholder="e.g. Please re-upload your CV with contact info visible, or correct your matriculation number format."
            />
          </Field>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={suspendConfirmOpen}
        onClose={() => {
          setSuspendConfirmOpen(false);
          setSelectedUser(null);
        }}
        onConfirm={handleSuspend}
        title="Suspend user account?"
        description={`Are you sure you want to suspend ${selectedUser?.firstName} ${selectedUser?.lastName}? All active login sessions will be immediately terminated.`}
        confirmLabel="Suspend user"
        variant="danger"
        isLoading={isSuspending}
      />

      <ConfirmModal
        isOpen={reactivateConfirmOpen}
        onClose={() => {
          setReactivateConfirmOpen(false);
          setSelectedUser(null);
        }}
        onConfirm={handleReactivate}
        title="Reactivate user account?"
        description={`Are you sure you want to restore full access for ${selectedUser?.firstName} ${selectedUser?.lastName}?`}
        confirmLabel="Reactivate user"
        variant="primary"
        isLoading={isReactivating}
      />

      {/* Super admin only */}
      <ConfirmModal
        isOpen={deactivateConfirmOpen}
        onClose={() => {
          setDeactivateConfirmOpen(false);
          setSelectedUser(null);
        }}
        onConfirm={handleDeactivate}
        title="Permanently deactivate account?"
        description={`This action permanently deactivates ${selectedUser?.firstName}'s account and writes a security audit log.`}
        confirmLabel="Deactivate account"
        variant="danger"
        isLoading={isDeactivating}
      />
    </div>
  );
}
