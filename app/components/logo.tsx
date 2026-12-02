import Link from "next/link";
import { cn } from "@/app/lib/utils";

/** The stacked-layers mark: three offset bars, amber on top. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-brand shadow-[inset_0_1px_0_rgb(255_255_255/0.15)]",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-[60%]" fill="none">
        <rect x="4" y="4" width="16" height="4" rx="2" className="fill-amber" />
        <rect x="4" y="10" width="13" height="4" rx="2" fill="white" fillOpacity="0.9" />
        <rect x="4" y="16" width="10" height="4" rx="2" fill="white" fillOpacity="0.55" />
      </svg>
    </span>
  );
}

/** Mark + wordmark, linking home. */
export function Logo({
  href = "/",
  className,
  light = false,
}: {
  href?: string;
  className?: string;
  /** White wordmark, for dark or photo backgrounds. */
  light?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-brand/10", className)}
    >
      <LogoMark />
      <span className={cn("font-heading text-lg font-bold tracking-tight", light ? "text-white" : "text-fg-heading")}>
        Intern<span className="text-amber">Stack</span>
      </span>
    </Link>
  );
}
