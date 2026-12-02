"use client";

import {
  animate,
  MotionConfig,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { type ReactNode, useEffect, useRef } from "react";

// The marketing pages' motion: things rise gently into place the first time they scroll into
// view, groups arrive one after another, and figures count up. Only opacity and transforms move
// (cheap on any phone), each plays once, and with the OS's "reduce motion" on, MotionConfig drops
// the movement and keeps a plain fade.

/** A soft "ease out": quick to start, long settle. */
export const ease = [0.22, 1, 0.36, 1] as const;

/** Start a little before the element is fully in view, and only once. */
const viewport = { once: true, amount: 0.2, margin: "0px 0px -8% 0px" } as const;

const tags = {
  div: motion.div,
  section: motion.section,
  h1: motion.h1,
  h2: motion.h2,
  p: motion.p,
  ul: motion.ul,
  ol: motion.ol,
  li: motion.li,
  article: motion.article,
  span: motion.span,
} as const;
type Tag = keyof typeof tags;

/** Wrap a page so the OS's reduced-motion setting is respected by everything inside. */
export function LandingMotion({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Rises (or slides, with `x`) and fades in the first time it scrolls into view. */
export function Reveal({
  as = "div",
  children,
  className,
  delay = 0,
  y = 24,
  x = 0,
  scale = 1,
  immediate = false,
}: {
  as?: Tag;
  children?: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  x?: number;
  scale?: number;
  /** Play on mount instead of on scroll — for content above the fold. */
  immediate?: boolean;
}) {
  const Component = tags[as];
  const shown = { opacity: 1, y: 0, x: 0, scale: 1 };
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y, x, scale }}
      {...(immediate ? { animate: shown } : { whileInView: shown, viewport })}
      transition={{ duration: 0.7, ease, delay }}
    >
      {children}
    </Component>
  );
}

const group = {
  hidden: {},
  shown: (stagger: number) => ({ transition: { staggerChildren: stagger, delayChildren: 0.05 } }),
};
const item = {
  hidden: ({ y, x }: { y: number; x: number }) => ({ opacity: 0, y, x }),
  shown: { opacity: 1, y: 0, x: 0, transition: { duration: 0.6, ease } },
};

/** Its `RevealItem`s come in one after another when the group scrolls into view. */
export function RevealGroup({
  as = "div",
  children,
  className,
  stagger = 0.09,
  immediate = false,
}: {
  as?: Tag;
  children?: ReactNode;
  className?: string;
  stagger?: number;
  immediate?: boolean;
}) {
  const Component = tags[as];
  return (
    <Component
      className={className}
      variants={group}
      custom={stagger}
      initial="hidden"
      {...(immediate ? { animate: "shown" } : { whileInView: "shown", viewport })}
    >
      {children}
    </Component>
  );
}

/** One of a `RevealGroup`'s children; `x` slides it in from the side instead of rising. */
export function RevealItem({
  as = "div",
  children,
  className,
  y = 20,
  x = 0,
}: {
  as?: Tag;
  children?: ReactNode;
  className?: string;
  y?: number;
  x?: number;
}) {
  const Component = tags[as];
  return (
    <Component className={className} variants={item} custom={{ y, x }}>
      {children}
    </Component>
  );
}

/**
 * A figure like "3", "100%" or "24h" that counts up from 0 the first time it's seen; the text
 * around the number stays put. Reduced motion shows the final figure straight away.
 */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [, prefix = "", digits = "", suffix = ""] = /^(\D*)(\d+(?:\.\d+)?)(.*)$/.exec(value) ?? [];
  const target = Number(digits);
  const count = useMotionValue(reduce || !digits ? target : 0);
  const shown = useTransform(count, (latest) => `${prefix}${Math.round(latest)}${suffix}`);

  useEffect(() => {
    if (!inView || reduce || !digits) return;
    const controls = animate(count, target, { duration: 1.6, ease });
    return () => controls.stop();
  }, [inView, reduce, digits, target, count]);

  if (!digits) return <span className={className}>{value}</span>;
  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{value}</span>
      <motion.span aria-hidden>{shown}</motion.span>
    </span>
  );
}
