"use client";

import type React from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Field } from "@/app/components/ui/field";
import { Badge, type BadgeTone } from "@/app/components/ui/badge";

/**
 * A text field that turns entries into removable chips. The parent owns the list and decides
 * what "add" means: `onAdd` receives the key/click event (Enter or the + button).
 */
export function ChipInput({
  id,
  label,
  hint,
  placeholder,
  value,
  onValueChange,
  onAdd,
  chips,
  onRemove,
  tone = "neutral",
  emptyText,
}: {
  id: string;
  label: string;
  hint?: string;
  placeholder: string;
  value: string;
  onValueChange: (value: string) => void;
  onAdd: (e: React.KeyboardEvent | React.MouseEvent) => void;
  chips: string[];
  onRemove: (chip: string) => void;
  tone?: BadgeTone;
  emptyText?: string;
}) {
  return (
    <Field label={label} htmlFor={id} hint={hint}>
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <Input
            id={id}
            value={value}
            onChange={(e) => onValueChange(e.target.value)}
            onKeyDown={onAdd}
            placeholder={placeholder}
          />
        </div>
        <Button type="button" variant="outline" size="icon" className="size-11" onClick={onAdd} aria-label={`Add ${label.toLowerCase()}`}>
          <Plus />
        </Button>
      </div>
      {chips.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {chips.map((chip) => (
            <Badge key={chip} tone={tone} className="py-1 pr-1.5">
              {chip}
              <button
                type="button"
                onClick={() => onRemove(chip)}
                aria-label={`Remove ${chip}`}
                className="flex size-4 items-center justify-center rounded-full opacity-70 transition-opacity hover:opacity-100"
              >
                <X />
              </button>
            </Badge>
          ))}
        </div>
      ) : emptyText ? (
        <p className="pt-1 type-caption text-fg-caption">{emptyText}</p>
      ) : null}
    </Field>
  );
}
