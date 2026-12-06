"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Bell, Briefcase, CheckSquare, FileCheck, Search, Send, Sparkles } from "lucide-react";
import { useAuthStore } from "@/app/stores/authStore";
import { useStudentDashboard, useStudentProfile } from "@/app/hooks/useStudent";
import { useApplyToListing } from "@/app/hooks/useListings";
import { useStudentApplicationBreakdown, useStudentMetrics } from "@/app/hooks/useMetrics";
import { useNotifications, useUnreadNotificationsCount } from "@/app/hooks/useNotifications";
import type { Listing } from "@/app/types/listing";
import { PageHeader } from "@/app/components/page-header";
import { StatCard, StatGrid } from "@/app/components/stat-card";
import { EmptyState } from "@/app/components/empty-state";
import { SuccessModal, FailureModal } from "@/app/components/action-dialogs";
import { Button } from "@/app/components/ui/button";
import { Card } from "@/app/components/ui/card";
import { getApiError } from "@/app/lib/api-error";
import { ListingCard, ListingCardSkeleton } from "@/app/features/student/listing-card";
import { useNow } from "@/app/features/student/use-now";
import {
  ProfileChecklist,
  ProfileStrength,
  SiwesCountdown,
  deriveChecklist,
} from "@/app/features/student/overview/profile-band";
import {
  ApplicationsBreakdown,
  ClosingSoon,
  LatestNotifications,
  WeeklyActivity,
} from "@/app/features/student/overview/insights";

function greeting(now: number) {
  const h = new Date(now).getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export default function StudentDashboardPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const now = useNow();
  const { data: dashboard, isLoading } = useStudentDashboard();
  const { data: profile, isLoading: profileLoading } = useStudentProfile();
  const { data: metrics, isLoading: metricsLoading } = useStudentMetrics();
  const breakdown = useStudentApplicationBreakdown();
  const { data: notifications, isLoading: notificationsLoading } = useNotifications({ limit: 4 });
  const { data: unreadCount } = useUnreadNotificationsCount();
  const { mutateAsync: applyToListing, isPending: isApplying } = useApplyToListing();

  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [failureModalData, setFailureModalData] = useState<{
    isOpen: boolean;
    title?: string;
    message: string;
    code?: string;
  }>({
    isOpen: false,
    message: "",
  });

  const handleApply = async (listing: Listing) => {
    try {
      setSelectedListing(listing);
      await applyToListing(listing._id);
      setSuccessModalOpen(true);
    } catch (err: unknown) {
      const errRes = getApiError(err);
      const message =
        errRes.message || "Could not submit application. Please ensure your profile is complete.";
      const code = errRes.code || "APPLICATION_ERROR";
      setFailureModalData({
        isOpen: true,
        title: "Application Notice",
        message,
        code,
      });
    }
  };

  const displayName = user?.firstName || dashboard?.profile?.firstName || "Student";
  const completion = dashboard?.profile?.completionPercentage ?? profile?.completionPercentage ?? 0;
  const isReady = dashboard?.profile?.isReadyToApply ?? profile?.isReadyToApply ?? false;
  const suggested = dashboard?.suggestedListings ?? [];
  const unread = unreadCount ?? dashboard?.notifications?.unreadCount ?? 0;
  const checklist = metrics?.profileChecklist ?? deriveChecklist(profile);
  const weeklySpark = metrics?.activity?.slice(-8).map((w) => w.applications);

  const today = new Date(now).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <PageHeader
        eyebrow={<span suppressHydrationWarning>{today}</span>}
        title={<span suppressHydrationWarning>{`${greeting(now)}, ${displayName}`}</span>}
        description="Here's where your SIWES search stands today: your profile, applications and the openings worth a look."
        actions={
          <>
            <Button asChild>
              <Link href="/dashboard/listings">
                <Search />
                Find internships
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/dashboard/submissions">
                <Send />
                Submit a lead
              </Link>
            </Button>
          </>
        }
      />

      {/* Top band: countdown · profile strength · checklist */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        <SiwesCountdown profile={profile} loading={profileLoading} now={now} />
        <ProfileStrength completion={completion} ready={isReady} loading={isLoading} />
        <ProfileChecklist
          items={checklist}
          loading={profileLoading && !metrics}
          className="md:col-span-2 xl:col-span-1"
        />
      </div>

      <StatGrid>
        <StatCard
          index={0}
          featured
          title="Active applications"
          value={dashboard?.applications?.active ?? 0}
          subtitle="Up to 2 at a time"
          icon={<CheckSquare />}
        />
        <StatCard
          index={1}
          title="Total applications"
          value={dashboard?.applications?.total ?? 0}
          subtitle="Since you joined"
          icon={<FileCheck />}
          accentColor="blue"
          spark={weeklySpark}
        />
        <StatCard
          index={2}
          title="Matching listings"
          value={metrics?.matchingListings ?? "—"}
          subtitle={
            !metrics
              ? "Coming soon"
              : metrics.matchingListings === null
                ? "Set your preferences to see matches"
                : metrics.deadlinesThisWeek > 0
                  ? `${metrics.deadlinesThisWeek} closing this week`
                  : "Fit your locations and internship type"
          }
          icon={<Sparkles />}
          accentColor="purple"
          // No preferences yet: the card takes them to the profile to set them.
          onClick={metrics && metrics.matchingListings === null ? () => router.push("/dashboard/profile") : undefined}
        />
        <StatCard
          index={3}
          title="Unread notifications"
          value={unread}
          subtitle={unread > 0 ? "Waiting for you" : "All caught up"}
          icon={<Bell />}
          accentColor="amber"
        />
      </StatGrid>

      {/* Applications + weekly activity */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-5">
        <ApplicationsBreakdown
          byStatus={breakdown.byStatus}
          total={breakdown.total}
          loading={breakdown.isLoading}
          responseRate={metrics?.responseRate}
          className="xl:col-span-2"
        />
        <WeeklyActivity activity={metrics?.activity} loading={metricsLoading} className="xl:col-span-3" />
      </div>

      {/* Suggested listings */}
      <section className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-4">
          <div className="min-w-0">
            <h2 className="type-h3 text-fg-heading">Suggested for you</h2>
            <p className="mt-1 type-body-sm text-fg-caption">
              Curated opportunities matching your faculty and skills.
            </p>
          </div>
          <Button variant="link" asChild className="shrink-0">
            <Link href="/dashboard/listings">
              View all
              <ArrowRight />
            </Link>
          </Button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <ListingCardSkeleton key={i} />
            ))}
          </div>
        ) : suggested.length === 0 ? (
          <Card className="shadow-none">
            <EmptyState
              icon={<Briefcase />}
              title="No suggested listings right now"
              description="Explore all open SIWES internship placements in the directory."
              action={
                <Button size="sm" className="mt-5" asChild>
                  <Link href="/dashboard/listings">Browse all placements</Link>
                </Button>
              }
            />
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {suggested.map((listing) => (
              <ListingCard
                key={listing._id}
                listing={listing}
                viewHref="/dashboard/listings"
                onApply={() => handleApply(listing)}
                applyDisabled={isApplying}
                applying={isApplying && selectedListing?._id === listing._id}
              />
            ))}
          </div>
        )}
      </section>

      {/* Closing soon + notifications */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <ClosingSoon listings={suggested} loading={isLoading} now={now} />
        <LatestNotifications
          items={notifications?.items ?? []}
          unread={unread}
          loading={notificationsLoading}
          now={now}
        />
      </div>

      <SuccessModal
        isOpen={successModalOpen}
        onClose={() => setSuccessModalOpen(false)}
        title="Application Submitted!"
        message={`Your application for "${selectedListing?.title}" was successfully sent to the placement review committee.`}
        actionLabel="View My Applications"
        onAction={() => {
          setSuccessModalOpen(false);
          window.location.href = "/dashboard/applications";
        }}
      />

      <FailureModal
        isOpen={failureModalData.isOpen}
        onClose={() => setFailureModalData((prev) => ({ ...prev, isOpen: false }))}
        title={failureModalData.title}
        message={failureModalData.message}
        errorCode={failureModalData.code}
      />
    </div>
  );
}
