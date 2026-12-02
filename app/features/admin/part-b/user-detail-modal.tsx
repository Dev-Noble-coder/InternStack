"use client";

import type { ReactNode } from "react";
import { ExternalLink, FileText, GraduationCap } from "lucide-react";
import type { User } from "@/app/types/auth";
import type { StudentProfile } from "@/app/types/student";
import { Modal } from "@/app/components/modal";
import { EmptyState } from "@/app/components/empty-state";
import { StatusPill } from "@/app/components/status-pill";
import { Badge } from "@/app/components/ui/badge";
import { Avatar, Progress, Skeleton } from "@/app/components/ui/misc";
import { DetailGrid, DetailItem, DetailSection } from "@/app/features/admin/part-b/detail";
import { formatDate, formatDateTime, fullName } from "@/app/lib/format";

/** A user's account details and, for students, their academic profile. */
export function UserDetailModal({
  user,
  onClose,
  profile,
  isLoadingProfile,
  footer,
}: {
  user: User | null;
  onClose: () => void;
  profile?: StudentProfile;
  isLoadingProfile: boolean;
  footer?: ReactNode;
}) {
  const isStudent = user?.role === "student";
  const name = fullName(user) || user?.email || "User";

  return (
    <Modal
      isOpen={!!user}
      onClose={onClose}
      maxWidth="2xl"
      title={isStudent ? "Student profile & academic verification" : "User account"}
      description={user ? `User ID: ${user.id}` : undefined}
      footer={footer}
    >
      {user && (
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-4">
            <Avatar name={name} src={user.profilePicture} className="size-14" />
            <div className="min-w-0 flex-1">
              <p className="truncate type-h4 text-fg-heading">{name}</p>
              <p className="truncate type-body-sm text-fg-caption">{user.email}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <StatusPill status={user.role} />
                <StatusPill status={user.status} />
              </div>
            </div>
          </div>

          <DetailSection title="Account">
            <DetailGrid>
              <DetailItem label="Joined">{formatDate(user.createdAt)}</DetailItem>
              <DetailItem label="Last login">{formatDateTime(user.lastLoginAt)}</DetailItem>
              <DetailItem label="Email verified">{user.emailVerified ? "Yes" : "No"}</DetailItem>
              <DetailItem label="Updated">{formatDate(user.updatedAt)}</DetailItem>
            </DetailGrid>
          </DetailSection>

          {isStudent && (
            <DetailSection title="Academic profile">
              {isLoadingProfile ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-10 w-full" />
                  ))}
                </div>
              ) : !profile ? (
                <EmptyState
                  className="rounded-2xl border border-dashed border-line py-8"
                  icon={<GraduationCap />}
                  title="No profile yet"
                  description="Student profile has not been initialized yet."
                />
              ) : (
                <div className="flex flex-col gap-4">
                  <DetailGrid>
                    <DetailItem label="Institution">{profile.institution || "Not set"}</DetailItem>
                    <DetailItem label="Matric number" mono>
                      {profile.matricNumber || "Not set"}
                    </DetailItem>
                    <DetailItem label="Faculty & department">
                      {profile.faculty || "—"} / {profile.department || "—"}
                    </DetailItem>
                    <DetailItem label="Academic level">{profile.level || "—"}</DetailItem>
                    <DetailItem label="Internship scheme">
                      {profile.internshipType || "6-Month SIWES"}
                    </DetailItem>
                    <DetailItem label="Verification status">
                      {profile.isReadyToApply ? (
                        <Badge tone="success" dot>
                          Ready to apply (100%)
                        </Badge>
                      ) : (
                        <Badge tone="warning" dot>
                          Incomplete requirements
                        </Badge>
                      )}
                    </DetailItem>
                  </DetailGrid>

                  {typeof profile.completionPercentage === "number" && (
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <span className="type-caption text-fg-caption">Profile completion</span>
                        <span className="type-caption-medium text-fg-heading">
                          {profile.completionPercentage}%
                        </span>
                      </div>
                      <Progress
                        value={profile.completionPercentage}
                        tone={profile.completionPercentage >= 100 ? "success" : "brand"}
                      />
                    </div>
                  )}

                  {profile.cv?.url && (
                    <div className="flex flex-col gap-3 rounded-2xl border border-line p-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                          <FileText className="size-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate type-body-sm-semibold text-fg-heading">{profile.cv.filename}</p>
                          <p className="type-caption text-fg-caption">
                            Uploaded {formatDate(profile.cv.uploadedAt)}
                          </p>
                        </div>
                      </div>
                      <a
                        href={profile.cv.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 type-body-sm-semibold text-brand hover:underline"
                      >
                        Download CV
                        <ExternalLink className="size-3.5" />
                      </a>
                    </div>
                  )}

                  {profile.skills && profile.skills.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <span className="type-label text-fg-caption">Reported skills</span>
                      <div className="flex flex-wrap gap-1.5">
                        {profile.skills.map((skill, i) => (
                          <Badge key={i} tone="outline">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </DetailSection>
          )}
        </div>
      )}
    </Modal>
  );
}
