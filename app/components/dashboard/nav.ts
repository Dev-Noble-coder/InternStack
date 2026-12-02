import {
  Bell,
  Briefcase,
  Building2,
  CheckSquare,
  FileText,
  Inbox,
  LayoutDashboard,
  Send,
  User,
  UserPlus,
  Users,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  name: string;
  /** Longer description, shown in the search dialog. */
  hint: string;
  path: string;
  icon: LucideIcon;
  /** Sidebar group heading. */
  group: string;
  /** Active only on this exact path (for section roots). */
  exact?: boolean;
  superAdminOnly?: boolean;
  /** Which live count to show as a badge. */
  badge?: "notifications" | "submissions";
};

export const studentNav: NavItem[] = [
  { name: "Dashboard", hint: "Your stats and suggested internships", path: "/dashboard", icon: LayoutDashboard, group: "Overview", exact: true },
  { name: "Notifications", hint: "Alerts and placement updates", path: "/dashboard/notifications", icon: Bell, group: "Overview", badge: "notifications" },
  { name: "Find internships", hint: "Browse listings and apply in one click", path: "/dashboard/listings", icon: Briefcase, group: "Internships" },
  { name: "My applications", hint: "Track statuses and the withdrawal window", path: "/dashboard/applications", icon: CheckSquare, group: "Internships" },
  { name: "Submit a lead", hint: "Share an internship URL or enter one manually", path: "/dashboard/submissions", icon: Send, group: "Internships" },
  { name: "Profile & CV", hint: "Academic details, skills and CV", path: "/dashboard/profile", icon: User, group: "Account" },
];

export const adminNav: NavItem[] = [
  { name: "Dashboard", hint: "Platform metrics at a glance", path: "/admin", icon: LayoutDashboard, group: "Overview", exact: true },
  { name: "Applications", hint: "Vet, accept or reject, confirm placements", path: "/admin/applications", icon: CheckSquare, group: "Pipeline" },
  { name: "Submissions", hint: "Approve student leads into live listings", path: "/admin/submissions", icon: Inbox, group: "Pipeline", badge: "submissions" },
  { name: "Listings", hint: "Create, edit, close and expire listings", path: "/admin/listings", icon: Briefcase, group: "Catalogue" },
  { name: "Companies", hint: "Partner companies directory", path: "/admin/companies", icon: Building2, group: "Catalogue" },
  { name: "Users", hint: "Students and admins; suspend or flag", path: "/admin/users", icon: Users, group: "People" },
  { name: "Team & invites", hint: "Invite admins and manage access", path: "/admin/team", icon: UserPlus, group: "People", superAdminOnly: true },
  { name: "Audit logs", hint: "Who did what, and when", path: "/admin/audit-logs", icon: FileText, group: "System" },
];

export const isActivePath = (pathname: string, item: NavItem) =>
  item.exact ? pathname === item.path : pathname === item.path || pathname.startsWith(`${item.path}/`);

export const isAdminRole = (role?: string) => role === "admin" || role === "super_admin";

/** Items grouped by `group`, in first-seen order. */
export function groupNav(items: NavItem[]) {
  const groups: { label: string; items: NavItem[] }[] = [];
  for (const item of items) {
    const group = groups.find((g) => g.label === item.group);
    if (group) group.items.push(item);
    else groups.push({ label: item.group, items: [item] });
  }
  return groups;
}

/** Fired to open the ⌘K search from anywhere (the header listens). */
export const OPEN_SEARCH_EVENT = "internstack:open-search";
