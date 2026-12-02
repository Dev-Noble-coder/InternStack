"use client";

import { useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Menu } from "lucide-react";
import { cn } from "@/app/lib/utils";
import { Logo } from "@/app/components/logo";
import { Button } from "@/app/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/app/components/ui/sheet";
import { useAuthStore } from "@/app/stores/authStore";

const links = [
  { href: "/dashboard/listings", label: "Find internships" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/contact-us", label: "For companies" },
];

/** How far the page scrolls (px) while the bar shrinks from full width to compact. */
const SHRINK_DISTANCE = 240;

/**
 * Floating pill bar: logo, three links, one dark pill. As the page scrolls it narrows (1280 →
 * 960px), gets a little shorter and gains a shadow — tied to the scroll position through a
 * spring, so it eases both ways and grows back as you return to the top.
 */
export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const user = useAuthStore((state) => state.user);
  const dashboardHref = user?.role === "admin" || user?.role === "super_admin" ? "/admin" : "/dashboard";

  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const progress = useSpring(useTransform(scrollY, [0, SHRINK_DISTANCE], [0, 1], { clamp: true }), {
    stiffness: 260,
    damping: 34,
    mass: 0.6,
  });
  const maxWidth = useTransform(progress, [0, 1], [1280, 960]);
  const height = useTransform(progress, [0, 1], [64, 56]);
  const top = useTransform(progress, [0, 1], [16, 10]);
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 8));

  return (
    <motion.header style={reduce ? undefined : { paddingTop: top }} className="sticky top-0 z-40 w-full px-3 pt-3 sm:px-6">
      <motion.nav
        style={reduce ? undefined : { maxWidth, height }}
        className={cn(
          "mx-auto flex h-14 w-full max-w-7xl items-center gap-6 rounded-full border bg-card/95 pr-2 pl-5 backdrop-blur transition-[box-shadow,border-color] duration-300",
          scrolled ? "border-divider shadow-lift" : "border-line shadow-card",
        )}
      >
        <Logo />

        <ul className="hidden flex-1 items-center justify-center gap-1 md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  "rounded-full px-4 py-2 type-body-sm-medium transition-colors",
                  pathname === link.href
                    ? "bg-surface-2 text-fg-heading"
                    : "text-fg-body hover:bg-surface hover:text-fg-heading",
                )}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <Button asChild className="h-10 rounded-full bg-fg-heading px-5 hover:bg-brand">
              <Link href={dashboardHref}>Dashboard</Link>
            </Button>
          ) : (
            <>
              <Link
                href="/sign-in"
                className="rounded-full px-4 py-2 type-body-sm-medium text-fg-body transition-colors hover:text-fg-heading"
              >
                Log in
              </Link>
              <Button asChild className="h-10 rounded-full bg-fg-heading px-5 hover:bg-brand">
                <Link href="/sign-in?mode=register">Get started</Link>
              </Button>
            </>
          )}
        </div>

        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="ml-auto rounded-full md:hidden" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="p-5">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <Logo />
            <ul className="mt-8 flex flex-col">
              {[{ href: "/", label: "Home" }, ...links].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center justify-between border-b border-line py-4 type-body-sm-semibold",
                      pathname === link.href ? "text-fg-heading" : "text-fg-body",
                    )}
                  >
                    {link.label}
                    <ArrowRight className="size-4 text-fg-caption" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-col gap-2 pt-6">
              {user ? (
                <Button asChild size="lg" className="rounded-full">
                  <Link href={dashboardHref}>Open dashboard</Link>
                </Button>
              ) : (
                <>
                  <Button asChild size="lg" className="rounded-full">
                    <Link href="/sign-in?mode=register">Get started</Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="rounded-full">
                    <Link href="/sign-in">Log in</Link>
                  </Button>
                </>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </motion.nav>
    </motion.header>
  );
}
