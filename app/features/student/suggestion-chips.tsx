"use client";

import { Check, Plus, Sparkles } from "lucide-react";
import { cn } from "@/app/lib/utils";

/** Click-to-toggle suggestions under a comma-separated field. */
export function SuggestionChips({
  label,
  suggestions,
  isSelected,
  onToggle,
}: {
  label: string;
  suggestions: string[];
  isSelected: (value: string) => boolean;
  onToggle: (value: string) => void;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-line bg-surface p-3">
      <p className="flex items-center gap-1.5 type-caption text-fg-caption">
        <Sparkles className="size-3.5 shrink-0 text-amber-700" />
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {suggestions.map((value) => {
          const selected = isSelected(value);
          return (
            <button
              key={value}
              type="button"
              aria-pressed={selected}
              onClick={() => onToggle(value)}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 type-caption-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/20",
                selected
                  ? "border-brand bg-brand-50 text-brand"
                  : "border-line bg-card text-fg-body hover:border-divider hover:text-fg-heading",
              )}
            >
              {selected ? <Check className="size-3" /> : <Plus className="size-3 text-fg-caption" />}
              {value}
            </button>
          );
        })}
      </div>
    </div>
  );
}
