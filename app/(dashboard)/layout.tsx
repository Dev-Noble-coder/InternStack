"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { useAuthStore } from "@/app/stores/authStore";
import { DashboardSidebar } from "@/app/components/dashboard/sidebar";
import { DashboardHeader } from "@/app/components/dashboard/header";
import { isAdminRole } from "@/app/components/dashboard/nav";
import { LogoMark } from "@/app/components/logo";
import { Button } from "@/app/components/ui/button";
import { Spinner } from "@/app/components/ui/spinner";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, isInitializing } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isInitializing && !isAuthenticated) {
      router.push("/sign-in");
    }
  }, [isAuthenticated, isInitializing, router]);

  if (isInitializing || !isAuthenticated) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-background">
        <LogoMark className="size-12 animate-pulse rounded-2xl" />
        <p className="flex items-center gap-2 type-body-sm-medium text-fg-caption">
          <Spinner className="text-brand" /> Loading your workspace…
        </p>
      </div>
    );
  }

  if (pathname.startsWith("/admin") && !isAdminRole(user?.role)) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-background p-4">
        <div className="w-full max-w-md rounded-3xl border border-line bg-card p-8 text-center shadow-lift">
          <span className="mx-auto mb-5 flex size-14 items-center justify-center rounded-2xl bg-error-100 text-error-500">
            <ShieldAlert className="size-6" />
          </span>
          <h1 className="type-h2 text-fg-heading">Access restricted</h1>
          <p className="mt-2 type-body-sm text-fg-body">
            You don&apos;t have admin privileges for this area. Head back to your student portal.
          </p>
          <Button asChild className="mt-6">
            <Link href="/dashboard">Back to my dashboard</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh bg-background">
      <DashboardSidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader setMobileOpen={setMobileOpen} />
        <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 pt-2 pb-10 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
