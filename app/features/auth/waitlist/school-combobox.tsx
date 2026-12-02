"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, School, Search } from "lucide-react";
import { useDebounce } from "@/app/hooks/useDebounce";
import { controlClass } from "@/app/components/ui/input";
import { ease } from "@/app/features/landing/components/motion";
import { UNIVERSITIES } from "@/app/features/auth/waitlist/options";
import { cn } from "@/app/lib/utils";

/** A searchable list of Nigerian institutions. Picking one closes the list and clears the search. */
export function SchoolCombobox({
  id,
  value,
  onChange,
  disabled,
}: {
  id?: string;
  value: string;
  onChange: (val: string) => void;
  disabled?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounce(searchTerm, 150);
  const rootRef = useRef<HTMLDivElement>(null);

  const filteredSchools = UNIVERSITIES.filter((school) =>
    school.toLowerCase().includes(debouncedSearch.toLowerCase()),
  );

  // Close on a click outside or Escape.
  useEffect(() => {
    if (!isOpen) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setIsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [isOpen]);

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          controlClass,
          "flex h-11 cursor-pointer items-center gap-2.5 pr-3 text-left",
          isOpen && "border-brand ring-4 ring-brand/10",
        )}
      >
        <School className="size-4 shrink-0 text-fg-caption" />
        <span className={cn("min-w-0 flex-1 truncate", !value && "text-fg-caption")}>
          {value || "Select your institution..."}
        </span>
        <ChevronDown
          className={cn("size-4 shrink-0 text-fg-caption transition-transform", isOpen && "rotate-180")}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease }}
            className="absolute z-30 mt-2 flex max-h-72 w-full flex-col overflow-hidden rounded-xl border border-line bg-popover shadow-pop"
          >
            <div className="flex items-center gap-2 border-b border-line px-3.5 py-2.5">
              <Search className="size-4 shrink-0 text-fg-caption" />
              <input
                autoFocus
                type="text"
                aria-label="Search schools"
                placeholder="Search schools..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full min-w-0 bg-transparent type-body text-fg-heading outline-none placeholder:text-fg-caption"
              />
            </div>
            <div role="listbox" className="overflow-y-auto overscroll-contain p-1.5">
              {filteredSchools.length > 0 ? (
                filteredSchools.map((school) => {
                  const selected = school === value;
                  return (
                    <button
                      key={school}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      onClick={() => {
                        onChange(school);
                        setIsOpen(false);
                        setSearchTerm("");
                      }}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left type-body-sm transition-colors outline-none focus-visible:bg-surface-2",
                        selected
                          ? "bg-brand-50 text-brand"
                          : "text-fg-body hover:bg-surface-2 hover:text-fg-heading",
                      )}
                    >
                      <span className="min-w-0 flex-1">{school}</span>
                      {selected && <Check className="size-4 shrink-0" />}
                    </button>
                  );
                })
              ) : (
                <p className="px-3 py-6 text-center type-body-sm text-fg-caption">
                  No schools found. Try selecting &quot;Other&quot;
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
