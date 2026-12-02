"use client";

import { useState } from "react";
import {
  BadgeCheck,
  CircleAlert,
  ExternalLink,
  FileText,
  CheckCircle2,
  Circle,
} from "lucide-react";
import toast from "react-hot-toast";
import { useStudentProfile, useUpdateStudentProfile } from "@/app/hooks/useStudent";
import { useAuthStore } from "@/app/stores/authStore";
import { cn } from "@/app/lib/utils";
import { PageHeader } from "@/app/components/page-header";
import { SuccessModal } from "@/app/components/action-dialogs";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Avatar, Progress, Skeleton } from "@/app/components/ui/misc";
import { getApiError } from "@/app/lib/api-error";
import { ProfileForm, type ProfileFormValues } from "@/app/features/student/profile-form";

export default function StudentProfilePage() {
  const { user } = useAuthStore();
  const { data: profile, isLoading } = useStudentProfile();
  const { mutateAsync: updateProfile, isPending: isSaving } = useUpdateStudentProfile();
  const [successModalOpen, setSuccessModalOpen] = useState(false);

  const handleSubmit = async (values: ProfileFormValues) => {
    try {
      await updateProfile(values);
      setSuccessModalOpen(true);
    } catch (err: unknown) {
      toast.error(getApiError(err).message || "Failed to update profile. Please try again.");
    }
  };

  const completion = profile?.completionPercentage ?? 0;
  const isReady = profile?.isReadyToApply ?? false;
  const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(" ");

  const requirements = [
    { label: "Institution", done: Boolean(profile?.institution) },
    { label: "Matric number", done: Boolean(profile?.matricNumber) },
    { label: "CV linked", done: Boolean(profile?.cv?.url) },
  ];

  if (isLoading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="space-y-2">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-72 max-w-full" />
          <Skeleton className="h-4 w-96 max-w-full" />
        </div>
        <Skeleton className="h-36 rounded-2xl" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Skeleton className="h-96 rounded-2xl lg:col-span-2" />
          <Skeleton className="h-56 rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Student profile"
        title="Profile & placement credentials"
        description="Employers require your matric number, verified tertiary institution, and CV before reviewing applications."
      />

      {/* Readiness banner */}
      <Card
        className={cn(
          "overflow-hidden",
          isReady ? "border-success-100" : "border-amber-100",
        )}
      >
        <div className="flex flex-col gap-5 p-5 sm:p-6 md:flex-row md:items-center">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            <Avatar
              name={fullName || "Student"}
              src={profile?.profilePictureUrl ?? user?.profilePicture}
              className="size-12 type-body-sm-semibold"
            />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="type-h4 text-fg-heading">{fullName || "Your profile"}</h2>
                {isReady ? (
                  <Badge tone="success">
                    <BadgeCheck />
                    Ready to apply
                  </Badge>
                ) : (
                  <Badge tone="warning">
                    <CircleAlert />
                    Incomplete requirements
                  </Badge>
                )}
              </div>
              <div className="mt-3 flex items-center gap-3">
                <Progress
                  value={completion}
                  tone={isReady ? "success" : "amber"}
                  className="flex-1"
                />
                <span className="w-10 shrink-0 text-right type-body-sm-semibold text-fg-heading">
                  {completion}%
                </span>
              </div>
              <p className="mt-1.5 type-caption text-fg-caption">Profile &amp; verification score</p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-2 md:w-56 md:flex-col md:gap-1.5">
            {requirements.map((req) => (
              <li
                key={req.label}
                className={cn(
                  "flex items-center gap-2 type-body-sm",
                  req.done ? "text-fg-body" : "text-fg-caption",
                )}
              >
                {req.done ? (
                  <CheckCircle2 className="size-4 shrink-0 text-success-500" />
                ) : (
                  <Circle className="size-4 shrink-0 text-fg-caption" />
                )}
                {req.label}
              </li>
            ))}
          </ul>
        </div>
      </Card>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <ProfileForm
            key={JSON.stringify(profile ?? null)}
            profile={profile}
            account={{ name: fullName, email: user?.email ?? "" }}
            isSaving={isSaving}
            onSubmit={handleSubmit}
          />
        </div>

        <div className="flex flex-col gap-6 lg:sticky lg:top-6">
          {/* CV */}
          <Card>
            <CardHeader>
              <div className="min-w-0">
                <CardTitle>Curriculum vitae</CardTitle>
                <CardDescription>Your master CV, attached to every application.</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              {profile?.cv?.url ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-success-100 text-success-500">
                      <FileText className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate type-body-sm-semibold text-fg-heading">
                        {profile.cv.filename || "Resume.pdf"}
                      </p>
                      <p className="type-caption text-fg-caption">
                        Uploaded{" "}
                        {profile.cv.uploadedAt
                          ? new Date(profile.cv.uploadedAt).toLocaleDateString()
                          : "recently"}
                      </p>
                    </div>
                  </div>
                  <Button variant="outline" asChild>
                    <a href={profile.cv.url} target="_blank" rel="noreferrer">
                      View CV
                      <ExternalLink />
                    </a>
                  </Button>
                </div>
              ) : (
                <div className="flex items-start gap-3 rounded-xl bg-warning-100 p-4">
                  <CircleAlert className="mt-0.5 size-4 shrink-0 text-warning-500" />
                  <p className="type-body-sm text-warning-700">
                    You have not linked your CV yet. A CV is required before 1-click apply becomes enabled.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <SuccessModal
        isOpen={successModalOpen}
        onClose={() => setSuccessModalOpen(false)}
        title="Profile Updated Successfully!"
        message="Your academic credentials, internship preferences, and skills have been saved."
        actionLabel="Continue to Dashboard"
        onAction={() => {
          setSuccessModalOpen(false);
          window.location.href = "/dashboard";
        }}
      />
    </div>
  );
}
