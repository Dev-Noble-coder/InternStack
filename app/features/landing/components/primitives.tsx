import type { ReactNode } from "react";
import { cn } from "@/app/lib/utils";
import { RevealGroup, RevealItem } from "@/app/features/landing/components/motion";

/** The marketing pages' content width and side gutters. */
export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

/**
 * The small label above a section heading: plain text with a short rule under it (or beside it
 * when centered). No pill, no tint.
 */
export function SectionLabel({
  children,
  align = "left",
  className,
}: {
  children: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex type-body-sm-medium text-fg-caption",
        align === "center" ? "items-center justify-center gap-3" : "flex-col gap-3",
        className,
      )}
    >
      {align === "center" && <span aria-hidden className="h-px w-6 bg-divider" />}
      {children}
      <span aria-hidden className={cn("h-px w-6", align === "center" ? "bg-divider" : "bg-fg-heading")} />
    </p>
  );
}

/** Label, heading and an optional paragraph — the top of every landing section. */
export function SectionIntro({
  label,
  title,
  description,
  align = "left",
  className,
}: {
  label?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <RevealGroup
      stagger={0.08}
      className={cn("flex flex-col", align === "center" ? "items-center text-center" : "items-start", className)}
    >
      {label && (
        <RevealItem>
          <SectionLabel align={align}>{label}</SectionLabel>
        </RevealItem>
      )}
      <RevealItem as="h2" className={cn("type-section text-fg-heading", label && "mt-5")}>
        {title}
      </RevealItem>
      {description && (
        <RevealItem as="p" className={cn("mt-4 max-w-xl type-lead text-fg-body", align === "center" && "mx-auto")}>
          {description}
        </RevealItem>
      )}
    </RevealGroup>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Older pieces still used by the auth, how-it-works and contact pages.                       */
/* ------------------------------------------------------------------------------------------ */

/** A small pill above a heading. */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1 type-caption-medium text-fg-body [&_svg]:size-3.5",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Emphasis for a word in a heading: bold weight, no decoration. */
export function Highlight({ children }: { children: ReactNode }) {
  return <strong className="font-bold">{children}</strong>;
}

/** The heading and description above a section's content. */
export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  className,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  align?: "center" | "left";
  className?: string;
}) {
  return <SectionIntro label={eyebrow} title={title} description={description} align={align} className={className} />;
}

/** A card that lifts a little under the pointer. */
export const liftOnHover =
  "transition-[translate,box-shadow,border-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-divider";

/** The dark pill with a white arrow circle at its end — "Send message", "Live chat". */
export function ArrowPillClass(light = false) {
  return cn(
    "group/pill inline-flex h-12 items-center gap-3 rounded-full py-1.5 pr-1.5 pl-5 type-button transition-colors outline-none focus-visible:ring-4 focus-visible:ring-brand/15",
    light ? "bg-card text-fg-heading hover:bg-amber-50" : "bg-fg-heading text-white hover:bg-brand",
  );
}

export function ArrowPillIcon({ light = false }: { light?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-9 items-center justify-center rounded-full transition-transform duration-300 group-hover/pill:translate-x-0.5",
        light ? "bg-fg-heading text-white" : "bg-card text-fg-heading",
      )}
    >
      <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 8h10M9 4l4 4-4 4" />
      </svg>
    </span>
  );
}
