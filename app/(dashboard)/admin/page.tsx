"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Award, Briefcase, CheckSquare, Inbox, Users } from "lucide-react";
import { useAdminAuditLogs, useAdminDashboard } from "@/app/hooks/useAdmin";
import {
  useAdminBreakdown,
  useAdminExpiringListings,
  useAdminOverviewMetrics,
  useAdminPipeline,
  useAdminReviewSpeed,
  useAdminTopCompanies,
} from "@/app/hooks/useMetrics";
import { PageHeader } from "@/app/components/page-header";
import { StatCard, StatGrid } from "@/app/components/stat-card";
import { Button } from "@/app/components/ui/button";
import { Tabs } from "@/app/components/ui/tabs";
import type { MetricsRange } from "@/app/types/metrics";
import { RANGES, RANGE_LABEL, trendOf } from "@/app/features/admin/overview/metrics";
import { ApplicationsChartCard, PlacementRateCard } from "@/app/features/admin/overview/chart-cards";
import { LocationBreakdownCard } from "@/app/features/admin/overview/breakdown-card";
import {
  PipelineFunnelCard,
  ReviewSpeedCard,
  SubmissionQueueCard,
} from "@/app/features/admin/overview/pipeline-cards";
import {
  ActivityCard,
  ClosingSoonCard,
  RecentApplicationsCard,
  RecentSignupsCard,
  TopCompaniesCard,
} from "@/app/features/admin/overview/feed-cards";

export default function AdminDashboardPage() {
  const [range, setRange] = useState<MetricsRange>("30d");

  const { data: dashboard, isLoading } = useAdminDashboard();
  const overview = useAdminOverviewMetrics(range);
  const pipeline = useAdminPipeline(range);
  const speed = useAdminReviewSpeed(range);
  const topCompanies = useAdminTopCompanies(range);
  const expiring = useAdminExpiringListings(7);
  const byLocation = useAdminBreakdown("location", range);
  const audit = useAdminAuditLogs({ limit: 8 });

  const stats = dashboard?.stats;
  const recentUsers = dashboard?.recentUsers || [];
  const recentApplications = dashboard?.recentApplications || [];
  const pendingSubmissions = dashboard?.pendingSubmissions ?? 0;

  const totals = overview.data?.totals;
  // placement confirmed ÷ (accepted + placement confirmed), straight from the API.
  const rate = pipeline.data?.placementRate;
  const placementRate = rate === null || rate === undefined ? null : Math.round(rate * 1000) / 10;
  const liveListings = pipeline.data?.listings.published ?? stats?.totalListings;

  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      <PageHeader
        eyebrow="Admin console"
        title="Dashboard"
        description="Students, listings, the vetting pipeline and confirmed placements at a glance."
        actions={
          <>
            <Tabs tabs={RANGES} activeTab={range} onChange={(id) => setRange(id as MetricsRange)} />
            <Button asChild>
              <Link href="/admin/applications">
                <CheckSquare /> Review applications
              </Link>
            </Button>
          </>
        }
      />

      {pendingSubmissions > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-3 rounded-2xl border border-amber-100 bg-amber-50 py-2.5 pr-2.5 pl-3.5"
        >
          <Inbox className="size-4 shrink-0 text-amber-700" />
          <p className="min-w-0 flex-1 type-body-sm text-fg-body">
            <span className="type-body-sm-semibold text-fg-heading">
              {pendingSubmissions} internship lead{pendingSubmissions > 1 ? "s" : ""}
            </span>{" "}
            awaiting review
            <span className="hidden md:inline"> · scraped and student-submitted leads ready to approve into listings</span>
          </p>
          <Button variant="accent" size="sm" className="shrink-0" asChild>
            <Link href="/admin/submissions">
              Open queue <ArrowRight />
            </Link>
          </Button>
        </motion.div>
      )}

      <StatGrid>
        <StatCard
          index={0}
          featured
          title="Active applications"
          value={isLoading ? "—" : (stats?.activeApplications ?? 0).toLocaleString()}
          subtitle="Right now · pending vetting & review"
          icon={<CheckSquare />}
          trend={trendOf(totals?.applications)}
          spark={overview.data?.series.map((d) => d.applications)}
        />
        <StatCard
          index={1}
          title="Students"
          value={isLoading ? "—" : (stats?.totalStudents ?? 0).toLocaleString()}
          subtitle={totals ? `All time · ${totals.signups.value.toLocaleString()} new, ${RANGE_LABEL[range]}` : "All time · registered students"}
          icon={<Users />}
          accentColor="blue"
          trend={trendOf(totals?.signups)}
        />
        <StatCard
          index={2}
          title="Live listings"
          value={liveListings === undefined ? "—" : liveListings.toLocaleString()}
          subtitle={`Right now · across ${(stats?.totalCompanies ?? 0).toLocaleString()} companies`}
          icon={<Briefcase />}
          accentColor="purple"
          trend={trendOf(totals?.newListings)}
        />
        <StatCard
          index={3}
          title="Placements confirmed"
          value={isLoading ? "—" : (stats?.placementsConfirmed ?? 0).toLocaleString()}
          subtitle={placementRate === null ? "All time" : `All time · ${placementRate}% of offers placed, ${RANGE_LABEL[range]}`}
          icon={<Award />}
          accentColor="emerald"
          trend={trendOf(totals?.placements)}
        />
      </StatGrid>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-3">
        <ApplicationsChartCard range={range} overview={overview.data} isLoading={overview.isLoading} />
        <PlacementRateCard pipeline={pipeline.data} isLoading={pipeline.isLoading} />
      </div>

      <div className="grid gap-4 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
        <PipelineFunnelCard pipeline={pipeline.data} isLoading={pipeline.isLoading} />
        <SubmissionQueueCard pipeline={pipeline.data} isLoading={pipeline.isLoading} />
        <ReviewSpeedCard
          speed={speed.data}
          isLoading={speed.isLoading}
          className="md:col-span-2 xl:col-span-1"
        />
      </div>

      <div className="grid gap-4 sm:gap-5 lg:grid-cols-2 xl:grid-cols-12">
        <RecentApplicationsCard
          applications={recentApplications}
          isLoading={isLoading}
          className="xl:col-span-5"
        />
        <ActivityCard
          logs={audit.data?.items ?? []}
          isLoading={audit.isLoading}
          isError={audit.isError}
          className="xl:col-span-4"
        />
        <div className="grid gap-4 sm:gap-5 lg:col-span-2 lg:grid-cols-2 xl:col-span-3 xl:grid-cols-1 xl:content-start">
          <TopCompaniesCard companies={topCompanies.data} isLoading={topCompanies.isLoading} />
          <ClosingSoonCard listings={expiring.data} isLoading={expiring.isLoading} />
        </div>
      </div>

      <LocationBreakdownCard rows={byLocation.data} isLoading={byLocation.isLoading} rangeLabel={RANGE_LABEL[range]} />

      <RecentSignupsCard users={recentUsers} isLoading={isLoading} />
    </div>
  );
}
