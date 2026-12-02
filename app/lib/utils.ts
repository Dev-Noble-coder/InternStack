import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/** The design's type roles, defined as `type-*` utilities in app/globals.css. Keep in sync. */
const typeRoles = [
  "display",
  "hero",
  "numeral",
  "section",
  "h1",
  "h2",
  "h3",
  "h4",
  "title",
  "stat",
  "stat-lg",
  "lead",
  "body",
  "body-sm",
  "body-sm-medium",
  "body-sm-semibold",
  "button",
  "caption",
  "caption-medium",
  "label",
];

const twMerge = extendTailwindMerge<"type-role">({
  extend: {
    classGroups: { "type-role": [{ type: typeRoles }] },
    conflictingClassGroups: {
      "type-role": ["font-family", "font-size", "font-weight", "leading", "tracking"],
    },
  },
});

/**
 * clsx + tailwind-merge, taught that a `type-*` role sets font, size, weight, line height and
 * tracking together — so `cn("text-sm font-medium", "type-h2")` keeps only `type-h2`.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
