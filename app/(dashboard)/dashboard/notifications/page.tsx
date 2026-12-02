"use client";

import { useState, type ReactNode } from "react";
import {
  AlertCircle,
  AlertTriangle,
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock,
  UserCheck,
} from "lucide-react";
import toast from "react-hot-toast";
import {
  useNotifications,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useUnreadNotificationsCount,
} from "@/app/hooks/useNotifications";
import type { Notification, NotificationType } from "@/app/types/notification";
import { cn } from "@/app/lib/utils";
import { PageHeader } from "@/app/components/page-header";
import { EmptyState } from "@/app/components/empty-state";
import { Button } from "@/app/components/ui/button";
import { Card } from "@/app/components/ui/card";
import { Skeleton } from "@/app/components/ui/misc";
import { Tabs } from "@/app/components/ui/tabs";
import { Pager } from "@/app/features/student/pager";
import { useNow } from "@/app/features/student/use-now";

function notificationIcon(type: NotificationType): { icon: ReactNode; tone: string } {
  switch (type) {
    case "PLACEMENT_CONFIRMED":
    case "APPLICATION_ACCEPTED":
      return { icon: <CheckCircle2 />, tone: "bg-success-100 text-success-500" };
    case "APPLICATION_REJECTED":
      return { icon: <AlertTriangle />, tone: "bg-error-100 text-error-500" };
    case "PROFILE_CV_ISSUE":
      return { icon: <AlertCircle />, tone: "bg-warning-100 text-warning-500" };
    case "LISTING_CLOSED":
    case "LISTING_EXPIRED":
      return { icon: <Clock />, tone: "bg-surface-2 text-fg-caption" };
    case "ADMIN_INVITATION":
      return { icon: <UserCheck />, tone: "bg-amber-50 text-amber-700" };
    default:
      return { icon: <Bell />, tone: "bg-info-100 text-info-500" };
  }
}

/** Splits notifications into Today / Yesterday / Earlier, keeping their order. */
function groupByDay(items: Notification[], now: number) {
  const startOfToday = new Date(now);
  startOfToday.setHours(0, 0, 0, 0);
  const today = startOfToday.getTime();
  const yesterday = today - 24 * 60 * 60 * 1000;
  const groups: { label: string; items: Notification[] }[] = [
    { label: "Today", items: [] },
    { label: "Yesterday", items: [] },
    { label: "Earlier", items: [] },
  ];
  for (const n of items) {
    const t = new Date(n.createdAt).getTime();
    groups[t >= today ? 0 : t >= yesterday ? 1 : 2].items.push(n);
  }
  return groups.filter((g) => g.items.length > 0);
}

export default function StudentNotificationsPage() {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [page, setPage] = useState(1);
  const now = useNow();

  const { data: notificationsData, isLoading } = useNotifications({
    page,
    limit: 15,
    isRead: activeTab === "unread" ? "false" : undefined,
  });

  const { data: unreadCount = 0 } = useUnreadNotificationsCount();
  const { mutateAsync: markAllRead, isPending: isMarkingAll } = useMarkAllNotificationsRead();
  const { mutateAsync: markRead } = useMarkNotificationRead();

  const handleMarkAll = async () => {
    try {
      await markAllRead();
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark notifications as read");
    }
  };

  const handleItemClick = async (item: Notification) => {
    if (!item.isRead) {
      try {
        await markRead(item._id);
      } catch {
        // silent
      }
    }
  };

  const tabs = [
    { id: "all", label: "All" },
    { id: "unread", label: "Unread", count: unreadCount },
  ];

  const items = notificationsData?.items || [];
  const pagination = notificationsData?.pagination;
  const groups = groupByDay(items, now);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Inbox"
        title="Notifications"
        description="Status updates on your applications, review verdicts, and placement confirmations."
        actions={
          unreadCount > 0 ? (
            <Button variant="outline" onClick={handleMarkAll} loading={isMarkingAll}>
              {!isMarkingAll && <CheckCheck />}
              Mark all as read
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          tabs={tabs}
          activeTab={activeTab}
          onChange={(t) => {
            setActiveTab(t);
            setPage(1);
          }}
        />
        {pagination && (
          <p className="type-caption text-fg-caption">
            <span className="type-caption-medium text-fg-heading">{pagination.total}</span> total
          </p>
        )}
      </div>

      {isLoading ? (
        <Card className="divide-y divide-line">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-start gap-4 p-4 sm:p-5">
              <Skeleton className="size-10 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-3 w-5/6" />
                <Skeleton className="h-3 w-24" />
              </div>
            </div>
          ))}
        </Card>
      ) : items.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Bell />}
            title={activeTab === "unread" ? "You're all caught up" : "No notifications yet"}
            description="When your applications are reviewed, accepted, or updated, alerts will appear here."
          />
        </Card>
      ) : (
        <div className="flex flex-col gap-5">
          {groups.map((group) => (
            <section key={group.label} className="flex flex-col gap-2">
              <h2 className="px-1 type-label text-fg-caption">{group.label}</h2>
              <Card className="divide-y divide-line overflow-hidden">
                {group.items.map((n) => {
                  const { icon, tone } = notificationIcon(n.type);
                  return (
                    <button
                      key={n._id}
                      type="button"
                      onClick={() => handleItemClick(n)}
                      className={cn(
                        "flex w-full items-start gap-3 p-4 text-left transition-colors outline-none hover:bg-surface focus-visible:bg-surface sm:gap-4 sm:p-5",
                        !n.isRead && "bg-brand-50/40",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-10 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5",
                          tone,
                        )}
                      >
                        {icon}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="flex items-start justify-between gap-3">
                          <span
                            className={cn(
                              "text-fg-heading",
                              n.isRead ? "type-body-sm-medium" : "type-body-sm-semibold",
                            )}
                          >
                            {n.title}
                          </span>
                          {!n.isRead && (
                            <span
                              aria-label="Unread"
                              className="mt-1.5 size-2 shrink-0 rounded-full bg-amber"
                            />
                          )}
                        </span>
                        <span className="type-body-sm text-fg-body">{n.message}</span>
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="type-caption text-fg-caption">
                            {new Date(n.createdAt).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                          {!n.isRead && (
                            <span className="type-caption-medium text-brand">Mark as read</span>
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </Card>
            </section>
          ))}
        </div>
      )}

      <Pager
        pagination={pagination}
        onPrevious={() => setPage((p) => Math.max(1, p - 1))}
        onNext={() => setPage((p) => p + 1)}
      />
    </div>
  );
}
