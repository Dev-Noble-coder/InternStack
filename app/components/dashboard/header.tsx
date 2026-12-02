"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import toast from "react-hot-toast";
import { Bell, CheckCheck, ChevronRight, Menu, Search } from "lucide-react";
import { cn } from "@/app/lib/utils";
import { timeAgo } from "@/app/lib/format";
import { Button } from "@/app/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { SearchDialog } from "@/app/components/dashboard/search-dialog";
import { adminNav, isActivePath, OPEN_SEARCH_EVENT, studentNav } from "@/app/components/dashboard/nav";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
  useUnreadNotificationsCount,
} from "@/app/hooks/useNotifications";

/** Slim top bar: where you are, search and notifications. The account menu lives in the sidebar. */
export function DashboardHeader({ setMobileOpen }: { setMobileOpen: (open: boolean) => void }) {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);

  const { data: unreadCount = 0 } = useUnreadNotificationsCount();
  const { data: notificationsData } = useNotifications({ limit: 5 });
  const { mutateAsync: markAllRead, isPending: isMarkingAll } = useMarkAllNotificationsRead();
  const { mutateAsync: markRead } = useMarkNotificationRead();
  const recent = notificationsData?.items ?? [];

  const inAdmin = pathname.startsWith("/admin");
  const current = (inAdmin ? adminNav : studentNav).find((item) => isActivePath(pathname, item));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    const onOpen = () => setSearchOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_SEARCH_EVENT, onOpen);
    };
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await markAllRead();
      toast.success("All notifications marked as read");
    } catch {
      toast.error("Failed to mark notifications as read");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 items-center gap-3 bg-background/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
        <Button
          variant="outline"
          size="icon"
          className="lg:hidden"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu />
        </Button>

        {/* Where you are */}
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5">
          <span className="hidden type-body-sm text-fg-caption sm:inline">{inAdmin ? "Admin console" : "Student portal"}</span>
          <ChevronRight className="hidden size-3.5 text-divider sm:block" />
          <span className="truncate type-body-sm-semibold text-fg-heading">{current?.name ?? "Dashboard"}</span>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="group hidden h-10 w-64 items-center gap-2.5 rounded-full border border-line bg-card px-4 text-left transition-colors hover:border-divider md:flex xl:w-80"
          >
            <Search className="size-4 text-fg-caption" />
            <span className="flex-1 type-body-sm text-fg-caption">Search…</span>
            <kbd className="rounded-md border border-line bg-surface px-1.5 type-caption text-fg-caption">⌘K</kbd>
          </button>
          <Button
            variant="outline"
            size="icon"
            className="rounded-full md:hidden"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
          >
            <Search />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="relative rounded-full" aria-label="Notifications">
                <Bell />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 flex size-4.5 items-center justify-center rounded-full bg-error-500 type-caption-medium text-white ring-2 ring-background">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-[min(22rem,calc(100vw-2rem))] p-0">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <p className="type-h4 text-fg-heading">
                  Notifications
                  {unreadCount > 0 && (
                    <span className="ml-2 rounded-full bg-error-100 px-2 py-0.5 type-caption-medium text-error-700">
                      {unreadCount} new
                    </span>
                  )}
                </p>
                {unreadCount > 0 && (
                  <Button variant="link" size="sm" onClick={handleMarkAllRead} disabled={isMarkingAll}>
                    <CheckCheck /> Mark all read
                  </Button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto p-1.5">
                {recent.length === 0 ? (
                  <p className="px-4 py-8 text-center type-body-sm text-fg-caption">You&apos;re all caught up.</p>
                ) : (
                  recent.map((n) => (
                    <DropdownMenuItem
                      key={n._id}
                      onSelect={(e) => {
                        e.preventDefault();
                        if (!n.isRead) markRead(n._id).catch(() => undefined);
                      }}
                      className="items-start gap-3 py-2.5"
                    >
                      <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.isRead ? "bg-transparent" : "bg-brand")} />
                      <span className="min-w-0 flex-1">
                        <span className={cn("block truncate type-body-sm-semibold", n.isRead ? "text-fg-body" : "text-fg-heading")}>
                          {n.title}
                        </span>
                        <span className="line-clamp-2 type-caption text-fg-caption">{n.message}</span>
                        <span className="mt-1 block type-caption text-fg-caption">{timeAgo(n.createdAt)}</span>
                      </span>
                    </DropdownMenuItem>
                  ))
                )}
              </div>
              <div className="border-t border-line p-1.5">
                <DropdownMenuItem asChild className="justify-center text-brand">
                  <Link href="/dashboard/notifications">View all notifications</Link>
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <SearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </>
  );
}
