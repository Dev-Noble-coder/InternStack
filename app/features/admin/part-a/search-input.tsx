"use client";

import { Search } from "lucide-react";
import { Input } from "@/app/components/ui/input";

/** The search box used in the admin list toolbars. */
export function SearchInput({
  value,
  onChange,
  placeholder,
  label,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
}) {
  return (
    <Input
      type="search"
      aria-label={label}
      icon={<Search />}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  );
}
