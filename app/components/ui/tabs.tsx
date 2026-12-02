"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/app/lib/utils";

export type TabItem = { id: string; label: string; count?: number };

/**
 * A segmented tab row with a sliding indicator. Controlled: pass `activeTab` and `onChange`.
 * Scrolls sideways on narrow screens instead of wrapping.
 */
export function Tabs({
  tabs,
  activeTab,
  onChange,
  className,
}: {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  const id = React.useId();
  return (
    <div
      role="tablist"
      className={cn(
        "no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-xl bg-surface-2 p-1",
        className,
      )}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={cn(
              "relative flex shrink-0 items-center gap-2 rounded-lg px-3.5 py-1.5 type-body-sm-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/20",
              active ? "text-fg-heading" : "text-fg-caption hover:text-fg-heading",
            )}
          >
            {active && (
              <motion.span
                layoutId={`tab-${id}`}
                className="absolute inset-0 rounded-lg bg-card shadow-card ring-1 ring-line"
                transition={{ type: "spring", bounce: 0.15, duration: 0.45 }}
              />
            )}
            <span className="relative">{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={cn(
                  "relative min-w-5 rounded-full px-1.5 text-center type-caption-medium",
                  active ? "bg-brand text-white" : "bg-divider/60 text-fg-body",
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
