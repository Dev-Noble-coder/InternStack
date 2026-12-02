"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";
import {
  ArrowLeftRight,
  ChevronsUpDown,
  GraduationCap,
  Inbox,
  LifeBuoy,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { cn } from "@/app/lib/utils";
import { Logo, LogoMark } from "@/app/components/logo";
import { Avatar } from "@/app/components/ui/misc";
import { Button } from "@/app/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/app/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { ConfirmModal } from "@/app/components/action-dialogs";
import { StatusPill } from "@/app/components/status-pill";
import {
  adminNav,
  groupNav,
  isActivePath,
  isAdminRole,
  OPEN_SEARCH_EVENT,
  studentNav,
  type NavItem,
} from "@/app/components/dashboard/nav";
import { useAuthStore } from "@/app/stores/authStore";
import { useAuth } from "@/app/hooks/useAuth";
import { useUnreadNotificationsCount } from "@/app/hooks/useNotifications";
import { studentService } from "@/app/services/student.service";
import { adminService } from "@/app/services/admin.service";

const COLLAPSE_KEY = "internstack.sidebar.collapsed";

/**
 * The dashboard navigation. Wide screens: a floating panel that collapses to an icon rail (the
 * choice is remembered). Phones and tablets: the expanded panel in a sheet from the left.
 */
export function DashboardSidebar({
  mobileOpen,
  setMobileOpen,
}: {
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}) {
  // The dashboard layout only renders in the browser (after auth loads), so reading storage
  // here can't cause a hydration mismatch.
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return window.localStorage.getItem(COLLAPSE_KEY) === "1";
    } catch {
      return false;
    }
  });

  const toggle = () =>
    setCollapsed((c) => {
      try {
        window.localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1");
      } catch {
        /* ignore */
      }
      return !c;
    });

  return (
    <>
      <motion.aside
        animate={{ width: collapsed ? 88 : 284 }}
        transition={{ type: "spring", stiffness: 320, damping: 34 }}
        className="sticky top-0 hidden h-dvh shrink-0 p-3 pr-0 lg:block"
      >
        <div className="relative h-full rounded-2xl border border-line bg-card">
          <button
            type="button"
            onClick={toggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="absolute top-5 -right-3.5 z-10 flex size-7 items-center justify-center rounded-full border border-line bg-card text-fg-caption transition-colors hover:text-fg-heading"
          >
            {collapsed ? <PanelLeftOpen className="size-3.5" /> : <PanelLeftClose className="size-3.5" />}
          </button>
          <SidebarBody collapsed={collapsed} />
        </div>
      </motion.aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="p-0" showClose={false}>
          <SheetTitle className="sr-only">Navigation</SheetTitle>
          <SidebarBody collapsed={false} onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>
    </>
  );
}

function SidebarBody({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const user = useAuthStore((state) => state.user);
  const isAdmin = isAdminRole(user?.role);
  const inAdmin = pathname.startsWith("/admin");

  // Same query keys as useStudentDashboard / useAdminDashboard, so the cache is shared.
  const student = useQuery({
    queryKey: ["student", "dashboard"],
    queryFn: () => studentService.getDashboard(),
    enabled: !inAdmin,
  });
  const admin = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => adminService.getDashboard(),
    enabled: inAdmin && isAdmin,
  });
  const { data: unread = 0 } = useUnreadNotificationsCount();
  const pending = admin.data?.data.pendingSubmissions ?? 0;

  const items = (inAdmin ? adminNav : studentNav).filter((i) => !i.superAdminOnly || user?.role === "super_admin");
  const badgeFor = (item: NavItem) =>
    item.badge === "notifications" ? unread : item.badge === "submissions" ? pending : 0;

  return (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className={cn("flex h-16 shrink-0 items-center", collapsed ? "justify-center" : "px-5")}>
        {collapsed ? (
          <Link href={inAdmin ? "/admin" : "/dashboard"} aria-label="InternStack home">
            <LogoMark />
          </Link>
        ) : (
          <Logo href={inAdmin ? "/admin" : "/dashboard"} />
        )}
      </div>

      {/* Quick search */}
      <div className={cn("pb-2", collapsed ? "px-3" : "px-4")}>
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            window.dispatchEvent(new Event(OPEN_SEARCH_EVENT));
          }}
          className={cn(
            "group relative flex h-10 w-full items-center gap-2.5 rounded-xl border border-line bg-surface text-left transition-colors hover:border-divider",
            collapsed ? "justify-center" : "px-3",
          )}
        >
          <Search className="size-4 text-fg-caption" />
          {!collapsed && (
            <>
              <span className="flex-1 type-body-sm text-fg-caption">Quick search</span>
              <kbd className="rounded-md border border-line bg-card px-1.5 type-caption text-fg-caption">⌘K</kbd>
            </>
          )}
          {collapsed && <Tip label="Search" />}
        </button>
      </div>

      {/* Groups */}
      <nav className={cn("no-scrollbar flex-1 px-3 pb-3", collapsed ? "overflow-visible" : "overflow-y-auto")}>
        {groupNav(items).map((group, gi) => (
          <div key={group.label} className={cn(gi > 0 && "mt-3 border-t border-line pt-3")}>
            {!collapsed && <p className="px-3 pb-1.5 type-caption-medium text-fg-caption">{group.label}</p>}
            <ul className="flex flex-col gap-0.5">
              {group.items.map((item) => (
                <li key={item.path}>
                  <NavLink item={item} collapsed={collapsed} badge={badgeFor(item)} onNavigate={onNavigate} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {/* Contextual card */}
      <div className={cn("pb-3", collapsed ? "px-3" : "px-4")}>
        {inAdmin ? (
          <PromoCard
            collapsed={collapsed}
            icon={<Inbox className="size-4" />}
            eyebrow="Review queue"
            title={pending > 0 ? `${pending} submission${pending === 1 ? "" : "s"} waiting` : "Queue is clear"}
            text={pending > 0 ? "Approve leads so students can apply." : "New leads from students land here."}
            href="/admin/submissions"
            cta="Open queue"
            dot={pending > 0}
            onNavigate={onNavigate}
          />
        ) : (
          <PromoCard
            collapsed={collapsed}
            icon={<Sparkles className="size-4" />}
            eyebrow="Profile strength"
            title={
              student.data
                ? student.data.data.profile.isReadyToApply
                  ? "You're ready to apply"
                  : `${student.data.data.profile.completionPercentage}% complete`
                : "Your profile"
            }
            progress={student.data?.data.profile.completionPercentage}
            text={
              student.data?.data.profile.isReadyToApply
                ? "Keep it fresh — companies see it with every application."
                : "Add your CV and details to unlock 1-click apply."
            }
            href="/dashboard/profile"
            cta={student.data?.data.profile.isReadyToApply ? "View profile" : "Complete profile"}
            dot={!!student.data && !student.data.data.profile.isReadyToApply}
            onNavigate={onNavigate}
          />
        )}
      </div>

      {/* Footer */}
      <div className={cn("border-t border-line p-3", collapsed && "flex flex-col items-center gap-1")}>
        {isAdmin && (
          <SideButton
            collapsed={collapsed}
            href={inAdmin ? "/dashboard" : "/admin"}
            icon={inAdmin ? <GraduationCap /> : <ShieldCheck />}
            label={inAdmin ? "Student portal" : "Admin console"}
            onNavigate={onNavigate}
            trailing={<ArrowLeftRight className="size-3.5 text-fg-caption" />}
          />
        )}
        <SideButton
          collapsed={collapsed}
          href="mailto:hello@internstack.com.ng"
          icon={<LifeBuoy />}
          label="Help & support"
          onNavigate={onNavigate}
        />
        <AccountMenu collapsed={collapsed} onNavigate={onNavigate} />
      </div>
    </div>
  );
}

function NavLink({
  item,
  collapsed,
  badge,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  badge: number;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = isActivePath(pathname, item);
  return (
    <Link
      href={item.path}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      aria-label={collapsed ? item.name : undefined}
      className={cn(
        "group relative flex h-10 items-center gap-3 rounded-xl type-body-sm-medium transition-colors",
        collapsed ? "justify-center" : "px-3",
        active ? "text-fg-heading" : "text-fg-body hover:bg-surface hover:text-fg-heading",
      )}
    >
      {active && (
        <motion.span
          layoutId="sidebar-active"
          className="absolute inset-0 rounded-xl border border-line bg-surface-2"
          transition={{ type: "spring", bounce: 0.15, duration: 0.4 }}
        />
      )}
      {active && !collapsed && <span className="absolute top-2.5 bottom-2.5 -left-3 w-1 rounded-r-full bg-amber" />}
      <item.icon className={cn("relative size-[18px] shrink-0", active ? "text-brand" : "text-fg-caption group-hover:text-fg-body")} />
      {!collapsed && <span className="relative flex-1 truncate">{item.name}</span>}
      {badge > 0 &&
        (collapsed ? (
          <span className="absolute top-2 right-2.5 size-2 rounded-full bg-error-500 ring-2 ring-card" />
        ) : (
          <span className="relative min-w-6 rounded-full bg-fg-heading px-1.5 py-px text-center type-caption-medium text-white">
            {badge > 99 ? "99+" : badge}
          </span>
        ))}
      {collapsed && <Tip label={item.name} />}
    </Link>
  );
}

function PromoCard({
  collapsed,
  icon,
  eyebrow,
  title,
  text,
  progress,
  href,
  cta,
  dot,
  onNavigate,
}: {
  collapsed: boolean;
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  text: string;
  progress?: number;
  href: string;
  cta: string;
  dot?: boolean;
  onNavigate?: () => void;
}) {
  if (collapsed) {
    return (
      <Link
        href={href}
        onClick={onNavigate}
        aria-label={`${eyebrow}: ${title}`}
        className="group relative mx-auto flex size-11 items-center justify-center rounded-full bg-brand text-amber"
      >
        {icon}
        {dot && <span className="absolute top-0.5 right-0.5 size-2.5 rounded-full bg-amber ring-2 ring-card" />}
        <Tip label={title} />
      </Link>
    );
  }
  return (
    <div className="relative overflow-hidden rounded-2xl bg-brand p-4 text-white">
      <svg aria-hidden viewBox="0 0 120 120" className="pointer-events-none absolute -top-6 -right-6 size-28 text-white/10">
        {[30, 50, 70, 90].map((r) => (
          <circle key={r} cx="120" cy="0" r={r} fill="none" stroke="currentColor" strokeWidth="1" />
        ))}
      </svg>
      <div className="relative flex items-center gap-2.5">
        <span className="flex size-8 items-center justify-center rounded-full bg-white/10 text-amber">{icon}</span>
        <span className="min-w-0">
          <span className="block type-caption text-white/60">{eyebrow}</span>
          <span className="block truncate type-body-sm-semibold">{title}</span>
        </span>
      </div>
      {progress !== undefined && (
        <div className="relative mt-3 h-1.5 overflow-hidden rounded-full bg-white/15">
          <div className="h-full rounded-full bg-amber transition-[width] duration-700" style={{ width: `${Math.min(100, progress)}%` }} />
        </div>
      )}
      <p className="relative mt-3 type-caption text-white/70">{text}</p>
      <Button asChild size="sm" className="relative mt-3 w-full rounded-lg bg-card text-fg-heading shadow-none hover:bg-amber-50">
        <Link href={href} onClick={onNavigate}>
          {cta}
        </Link>
      </Button>
    </div>
  );
}

function SideButton({
  collapsed,
  href,
  icon,
  label,
  trailing,
  onNavigate,
}: {
  collapsed: boolean;
  href: string;
  icon: React.ReactNode;
  label: string;
  trailing?: React.ReactNode;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-label={collapsed ? label : undefined}
      className={cn(
        "group relative flex h-10 items-center gap-3 rounded-xl type-body-sm-medium text-fg-body transition-colors hover:bg-surface hover:text-fg-heading [&>svg:first-child]:size-[18px] [&>svg:first-child]:text-fg-caption",
        collapsed ? "w-10 justify-center" : "px-3",
      )}
    >
      {icon}
      {!collapsed && <span className="flex-1 truncate">{label}</span>}
      {!collapsed && trailing}
      {collapsed && <Tip label={label} />}
    </Link>
  );
}

function AccountMenu({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const { logoutMutation } = useAuth();
  const [confirm, setConfirm] = useState(false);
  const name = user?.firstName
    ? `${user.firstName} ${user.lastName ?? ""}`.trim()
    : (user?.email?.split("@")[0] ?? "User");

  const logout = async () => {
    try {
      await logoutMutation.mutateAsync();
      toast.success("Logged out successfully");
      router.push("/sign-in");
    } catch {
      toast.error("Logout failed. Please try again.");
    } finally {
      setConfirm(false);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className={cn(
              "mt-1 flex items-center gap-3 rounded-xl text-left transition-colors outline-none hover:bg-surface focus-visible:ring-4 focus-visible:ring-brand/10 data-[state=open]:bg-surface",
              collapsed ? "size-11 justify-center" : "w-full p-2",
            )}
          >
            <Avatar name={name} src={user?.profilePicture} />
            {!collapsed && (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block truncate type-body-sm-semibold text-fg-heading">{name}</span>
                  <span className="block truncate type-caption text-fg-caption">{user?.email}</span>
                </span>
                <ChevronsUpDown className="size-4 text-fg-caption" />
              </>
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent side={collapsed ? "right" : "top"} align={collapsed ? "end" : "start"} className="w-64">
          <DropdownMenuLabel className="flex items-center gap-3">
            <Avatar name={name} src={user?.profilePicture} />
            <span className="min-w-0">
              <span className="block truncate type-body-sm-semibold text-fg-heading">{name}</span>
              <span className="block truncate type-caption text-fg-caption">{user?.email}</span>
            </span>
          </DropdownMenuLabel>
          <div className="px-2.5 pb-2">
            <StatusPill status={user?.role || "student"} />
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem asChild>
            <Link href="/dashboard/profile" onClick={onNavigate}>
              <User /> Profile & CV
            </Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem tone="danger" onSelect={() => setConfirm(true)}>
            <LogOut /> Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmModal
        isOpen={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={logout}
        title="Log out?"
        description="You'll need to sign in again to get back to your dashboard."
        confirmLabel="Log out"
        variant="danger"
        isLoading={logoutMutation.isPending}
      />
    </>
  );
}

/** A label that appears to the right of a rail icon on hover or keyboard focus. */
function Tip({ label }: { label: string }) {
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute top-1/2 left-full z-50 ml-3 -translate-y-1/2 rounded-lg bg-fg-heading px-2.5 py-1.5 type-caption-medium whitespace-nowrap text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
    >
      {label}
    </span>
  );
}
