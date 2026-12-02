"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { ArrowRight, CornerDownLeft, Search } from "lucide-react";
import { cn } from "@/app/lib/utils";
import { useAuthStore } from "@/app/stores/authStore";
import { adminNav, isAdminRole, studentNav, type NavItem } from "@/app/components/dashboard/nav";

/** ⌘K page switcher: type to filter, arrows to move, Enter to go. */
export function SearchDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);

  const groups = useMemo(() => {
    const isAdmin = isAdminRole(user?.role);
    const all: { label: string; items: NavItem[] }[] = [{ label: "Student portal", items: studentNav }];
    if (isAdmin)
      all.push({
        label: "Admin console",
        items: adminNav.filter((item) => !item.superAdminOnly || user?.role === "super_admin"),
      });
    const q = query.trim().toLowerCase();
    return all
      .map((group) => ({
        ...group,
        items: q
          ? group.items.filter(
              (item) => item.name.toLowerCase().includes(q) || item.hint.toLowerCase().includes(q),
            )
          : group.items,
      }))
      .filter((group) => group.items.length > 0);
  }, [query, user?.role]);

  const flat = groups.flatMap((group) => group.items);

  const go = (path: string) => {
    onOpenChange(false);
    router.push(path);
  };

  const close = (next: boolean) => {
    if (!next) {
      setQuery("");
      setCursor(0);
    }
    onOpenChange(next);
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={close}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-fg-heading/30 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed top-[12vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-line bg-card shadow-pop outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95"
        >
          <DialogPrimitive.Title className="sr-only">Search pages</DialogPrimitive.Title>
          <div className="flex items-center gap-3 border-b border-line px-4">
            <Search className="size-4 shrink-0 text-fg-caption" />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setCursor(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "ArrowDown") {
                  e.preventDefault();
                  setCursor((c) => Math.min(c + 1, flat.length - 1));
                } else if (e.key === "ArrowUp") {
                  e.preventDefault();
                  setCursor((c) => Math.max(c - 1, 0));
                } else if (e.key === "Enter" && flat[cursor]) {
                  go(flat[cursor].path);
                }
              }}
              placeholder="Search pages and tools…"
              className="h-14 w-full bg-transparent type-body text-fg-heading outline-none placeholder:text-fg-caption"
            />
            <kbd className="hidden rounded-md border border-line bg-surface px-1.5 py-0.5 type-caption text-fg-caption sm:block">
              Esc
            </kbd>
          </div>

          <div className="max-h-[60vh] overflow-y-auto p-2">
            {flat.length === 0 ? (
              <p className="px-4 py-10 text-center type-body-sm text-fg-caption">
                Nothing matches “{query}”.
              </p>
            ) : (
              groups.map((group) => (
                <div key={group.label} className="pb-1">
                  <p className="px-3 pt-3 pb-1.5 type-label text-fg-caption">{group.label}</p>
                  {group.items.map((item) => {
                    const index = flat.indexOf(item);
                    const active = index === cursor;
                    return (
                      <button
                        key={`${group.label}-${item.path}`}
                        type="button"
                        onMouseEnter={() => setCursor(index)}
                        onClick={() => go(item.path)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
                          active ? "bg-brand-50" : "hover:bg-surface",
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-lg ring-1",
                            active ? "bg-card text-brand ring-brand-100" : "bg-surface text-fg-caption ring-line",
                          )}
                        >
                          <item.icon className="size-4" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate type-body-sm-semibold text-fg-heading">{item.name}</span>
                          <span className="block truncate type-caption text-fg-caption">{item.hint}</span>
                        </span>
                        {active ? (
                          <CornerDownLeft className="size-4 text-brand" />
                        ) : (
                          <ArrowRight className="size-4 text-divider" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
