"use client";

import { type ReactNode, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/app/components/logo";
import { LandingMotion, RevealGroup, RevealItem, ease } from "@/app/features/landing/components/motion";
import { cn } from "@/app/lib/utils";

export type AuthPanelContent = {
  eyebrow: ReactNode;
  title: ReactNode;
  description: ReactNode;
  /** Each point becomes a slide after the first. */
  points: string[];
};

const defaultPanel: AuthPanelContent = {
  eyebrow: "Built for Nigerian SIWES students",
  title: "Find it. Apply. Get placed.",
  description:
    "Verified placements, a profile companies take seriously, and every application tracked in one place.",
  points: [
    "Verified companies that accept SIWES students.",
    "A profile that gets you noticed.",
    "Every application tracked, start to placement.",
  ],
};

/**
 * The frame for every auth page. Wide screens: a full-bleed photo with the brand line in the
 * bottom-left and the form in a white card floating on the right. Phones: just the form.
 */
export function AuthShell({
  eyebrow,
  title,
  description,
  icon,
  back = { href: "/", label: "Back to website" },
  width = "default",
  panel = defaultPanel,
  footer,
  children,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** A small icon tile above the heading. */
  icon?: ReactNode;
  back?: { href: string; label: string };
  /** `wide` for long forms like the waitlist. */
  width?: "default" | "wide";
  panel?: AuthPanelContent;
  /** Below the form, e.g. "Don't have an account? Sign up". */
  footer?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <LandingMotion>
      <div className="relative min-h-dvh bg-card lg:flex lg:bg-fg-heading">
        <PhotoPanel back={back} panel={panel} wide={width === "wide"} />

        {/* Form card */}
        <div
          className={cn(
            "relative flex min-h-dvh flex-col lg:sticky lg:top-0 lg:ml-auto lg:h-dvh lg:min-h-0 lg:shrink-0 lg:p-3",
            width === "wide" ? "lg:w-[min(46rem,60%)]" : "lg:w-[min(38rem,46%)]",
          )}
        >
          <div className="flex flex-1 flex-col bg-card lg:overflow-y-auto lg:rounded-2xl">
            {/* Phones: logo + back link on top */}
            <header className="flex items-center justify-between gap-4 px-5 pt-5 lg:hidden">
              <Logo />
              <Link href={back.href} className="flex items-center gap-1.5 type-body-sm-medium text-fg-body">
                <ArrowLeft className="size-4" /> Back
              </Link>
            </header>

            <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10 lg:py-14">
              <RevealGroup
                immediate
                stagger={0.07}
                className={cn("w-full", width === "wide" ? "max-w-2xl" : "max-w-105")}
              >
                <RevealItem>
                  {icon && (
                    <span className="mb-6 flex size-11 items-center justify-center rounded-xl border border-line bg-surface text-fg-heading [&_svg]:size-5">
                      {icon}
                    </span>
                  )}
                  {eyebrow && <p className="mb-3 type-body-sm-medium text-fg-caption">{eyebrow}</p>}
                  <h1 className="type-h1 text-fg-heading">{title}</h1>
                  {description && <p className="mt-2.5 type-body-sm text-fg-body">{description}</p>}
                </RevealItem>
                {children && <RevealItem className="mt-8">{children}</RevealItem>}
                {footer && <RevealItem className="mt-8">{footer}</RevealItem>}
              </RevealGroup>
            </main>
          </div>
        </div>
      </div>
    </LandingMotion>
  );
}

/** The photo half on wide screens: logo + back link on top, rotating brand line at the bottom. */
function PhotoPanel({
  back,
  panel,
  wide,
}: {
  back: { href: string; label: string };
  panel: AuthPanelContent;
  wide: boolean;
}) {
  const slides = [
    { title: panel.title, text: panel.description },
    ...panel.points.map((point) => ({ title: point as ReactNode, text: null as ReactNode })),
  ];
  const [index, setIndex] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce || slides.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => window.clearInterval(id);
  }, [reduce, slides.length]);

  return (
    <aside className="fixed inset-0 hidden lg:block">
      <Image src="/hero-image.jpg" alt="" fill priority sizes="100vw" className="-scale-x-100 object-cover" />
      {/* One flat tint so white text reads on any part of the photo */}
      <div aria-hidden className="absolute inset-0 bg-fg-heading/55" />

      <div
        className={cn(
          "relative flex h-full flex-col justify-between p-10 xl:p-14",
          wide ? "w-[calc(100%-min(46rem,60%))]" : "w-[calc(100%-min(38rem,46%))]",
        )}
      >
        <div className="flex items-center justify-between gap-6">
          <Logo light />
          <Link
            href={back.href}
            className="group flex items-center gap-1.5 type-body-sm-medium text-white/80 transition-colors hover:text-white"
          >
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" />
            {back.label}
          </Link>
        </div>

        <div className="max-w-xl">
          <p className="mb-4 type-body-sm-medium text-amber">{panel.eyebrow}</p>
          <div className="min-h-44">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease }}
              >
                <h2 className="type-section text-white">{slides[index].title}</h2>
                {slides[index].text && <p className="mt-4 max-w-md type-body text-white/75">{slides[index].text}</p>}
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-8 flex gap-1.5" role="tablist" aria-label="Highlights">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Highlight ${i + 1}`}
                onClick={() => setIndex(i)}
                className={cn(
                  "h-1.5 rounded-full transition-[width,background-color] duration-300",
                  i === index ? "w-7 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70",
                )}
              />
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}

/** "Text <link>" line under a form. */
export function AuthFooterLine({ children }: { children: ReactNode }) {
  return <p className="text-center type-body-sm text-fg-body">{children}</p>;
}

/** The inline link/button style used in footer lines. */
export const authLinkClass =
  "rounded type-body-sm-semibold text-fg-heading underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/20 disabled:pointer-events-none disabled:opacity-50";

