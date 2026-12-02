"use client";

import { motion } from "framer-motion";
import { cn } from "@/app/lib/utils";
import { ease } from "@/app/features/landing/components/motion";

/**
 * Curved seams between landing sections. Each shape is the top edge of the NEXT section's
 * background, drawn over the current one (viewBox 1440×100, filled below the curve).
 * `accent` traces the same curve a little above it in amber, drawing in on scroll.
 */
const shapes = {
  wave: {
    fill: "M0 52 C 180 92, 420 96, 640 62 S 1060 4, 1260 26 S 1400 52, 1440 44 V100 H0 Z",
    line: "M0 40 C 180 80, 420 84, 640 50 S 1060 -8, 1260 14 S 1400 40, 1440 32",
  },
  tilt: {
    fill: "M0 86 C 360 86, 980 18, 1440 12 V100 H0 Z",
    line: "M0 74 C 360 74, 980 6, 1440 0",
  },
  dome: {
    fill: "M0 100 C 300 18, 1140 18, 1440 100 Z",
    line: "M0 88 C 300 6, 1140 6, 1440 88",
  },
  dip: {
    fill: "M0 18 C 260 18, 420 92, 720 92 S 1180 18, 1440 18 V100 H0 Z",
    line: "M0 6 C 260 6, 420 80, 720 80 S 1180 6, 1440 6",
  },
} as const;

type Tone = "background" | "card";
const bg: Record<Tone, string> = { background: "bg-background", card: "bg-card" };
const fg: Record<Tone, string> = { background: "text-background", card: "text-card" };

export function CurveDivider({
  shape,
  from,
  to,
  flip = false,
  accent = false,
  className,
}: {
  shape: keyof typeof shapes;
  /** The section above. */
  from: Tone;
  /** The section below — the curve is filled with its colour. */
  to: Tone;
  /** Mirror left-to-right. */
  flip?: boolean;
  accent?: boolean;
  className?: string;
}) {
  const { fill, line } = shapes[shape];
  return (
    <div aria-hidden className={cn("relative -my-px", bg[from], className)}>
      <svg
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        className={cn("block h-14 w-full sm:h-20 lg:h-24", fg[to], flip && "-scale-x-100")}
      >
        <path d={fill} fill="currentColor" />
        {accent && (
          <motion.path
            d={line}
            fill="none"
            stroke="var(--amber)"
            strokeWidth="2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true, amount: 0.8 }}
            transition={{ duration: 1.6, ease }}
          />
        )}
      </svg>
    </div>
  );
}
