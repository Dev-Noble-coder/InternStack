"use client";

import { type FormEvent, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CalendarDays, Check, ChevronDown, ChevronRight, Globe, MapPin, Search, Type } from "lucide-react";
import * as Menu from "@radix-ui/react-dropdown-menu";
import { cn } from "@/app/lib/utils";
import { LogoMark } from "@/app/components/logo";
import { Container } from "@/app/features/landing/components/primitives";
import { Reveal, RevealGroup, RevealItem, ease } from "@/app/features/landing/components/motion";

const locations = ["Lagos", "Abuja", "Port Harcourt", "Ibadan", "Enugu", "Kano", "Benin City", "Remote"];

export function Hero() {
  return (
    <section className="relative">
      <Container className="pt-12 pb-20 sm:pt-16 lg:pt-20 lg:pb-28">
        <div className="grid items-center gap-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
          <RevealGroup immediate stagger={0.08}>
            <RevealItem>
              <p className="inline-flex items-center gap-2.5 rounded-full border border-line bg-card py-1.5 pr-4 pl-1.5 type-body-sm-medium text-fg-body">
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 type-caption-medium text-amber-700 ring-1 ring-amber-100">
                  SIWES
                </span>
                Built for students in Nigeria
              </p>
            </RevealItem>
            <RevealItem as="h1" className="mt-7 type-hero text-fg-heading">
              Land your <Scribbled>SIWES</Scribbled> <br className="hidden sm:block" />
              <strong className="font-bold">placement</strong> faster.
            </RevealItem>
            <RevealItem as="p" className="mt-6 max-w-md type-lead text-fg-body">
              Browse verified placements, build a profile companies trust, and apply in one click.
            </RevealItem>
            <RevealItem className="mt-10">
              <HeroSearch />
            </RevealItem>
            <RevealItem className="mt-8">
              <Link
                href="/how-it-works"
                className="group inline-flex items-center gap-3 rounded-xl border border-line bg-card py-2 pr-4 pl-2 transition-colors hover:border-divider"
              >
                <LogoMark className="size-10 rounded-lg" />
                <span>
                  <span className="block type-caption text-fg-caption">New to SIWES?</span>
                  <span className="flex items-center gap-1 type-body-sm-semibold text-fg-heading">
                    See how it works
                    <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </span>
              </Link>
            </RevealItem>
          </RevealGroup>

          <Reveal immediate delay={0.15} y={20}>
            <HeroVisual />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}

/** A bold word with an amber hand-drawn underline that draws itself in. */
function Scribbled({ children }: { children: string }) {
  return (
    <strong className="relative inline-block font-bold">
      {children}
      <svg
        aria-hidden
        viewBox="0 0 200 20"
        preserveAspectRatio="none"
        className="absolute -bottom-[0.12em] left-0 h-[0.28em] w-full overflow-visible text-amber"
      >
        <motion.path
          d="M3 13 C 40 5, 90 4, 130 8 S 185 14, 197 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, delay: 0.5, ease }}
        />
      </svg>
    </strong>
  );
}

/** Keyword + location, sent to the listings page as `?search=` and `?location=`. */
function HeroSearch() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (location) params.set("location", location);
    const query = params.toString();
    router.push(`/dashboard/listings${query ? `?${query}` : ""}`);
  };

  return (
    <form
      onSubmit={submit}
      role="search"
      className="grid gap-1.5 rounded-2xl border border-line bg-card p-1.5 shadow-lift sm:grid-cols-[1fr_1fr_auto]"
    >
      <label className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 transition-colors focus-within:bg-surface hover:bg-surface">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line text-fg-body">
          <Type className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block type-caption text-fg-caption">Search</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Role, skill or company"
            className="w-full bg-transparent type-body-sm-semibold text-fg-heading outline-none placeholder:font-normal placeholder:text-fg-body"
          />
        </span>
      </label>

      <LocationPicker value={location} onChange={setLocation} />

      <button
        type="submit"
        aria-label="Search placements"
        className="flex h-12 items-center justify-center gap-2 rounded-xl bg-fg-heading px-5 type-button text-white transition-colors hover:bg-brand focus-visible:ring-4 focus-visible:ring-brand/15 focus-visible:outline-none sm:h-auto sm:w-16 sm:px-0"
      >
        <Search className="size-5" />
        <span className="sm:hidden">Search placements</span>
      </button>
    </form>
  );
}

/** The location field: a styled menu the width of the field, instead of the browser's native list. */
function LocationPicker({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const options = [{ value: "", label: "Any location" }, ...locations.map((place) => ({ value: place, label: place }))];
  const current = options.find((option) => option.value === value) ?? options[0];
  return (
    <Menu.Root modal={false}>
      <Menu.Trigger className="group flex min-w-0 items-center gap-3 rounded-xl px-3 py-2.5 text-left outline-none transition-colors hover:bg-surface focus-visible:bg-surface data-[state=open]:bg-surface sm:border-l sm:border-line">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line text-fg-body">
          <MapPin className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block type-caption text-fg-caption">Location</span>
          <span className="block truncate type-body-sm-semibold text-fg-heading">{current.label}</span>
        </span>
        <ChevronDown className="size-4 text-fg-caption transition-transform duration-200 group-data-[state=open]:rotate-180" />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align="start"
          sideOffset={8}
          className="z-50 max-h-[var(--radix-dropdown-menu-content-available-height)] w-[var(--radix-dropdown-menu-trigger-width)] min-w-56 overflow-y-auto rounded-xl border border-line bg-card p-1.5 shadow-pop data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-top-1 data-[state=closed]:animate-out data-[state=closed]:fade-out-0"
        >
          <Menu.RadioGroup value={value} onValueChange={onChange}>
            {options.map((option) => {
              const Icon = option.value === "Remote" ? Globe : MapPin;
              return (
                <Menu.RadioItem
                  key={option.label}
                  value={option.value}
                  className={cn(
                    "flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 type-body-sm-medium text-fg-body outline-none select-none",
                    "data-[highlighted]:bg-surface-2 data-[highlighted]:text-fg-heading data-[state=checked]:text-fg-heading",
                    option.value === "" && "mb-1 border-b border-line pb-2.5",
                  )}
                >
                  <Icon className="size-4 text-fg-caption" />
                  <span className="flex-1">{option.label}</span>
                  <Menu.ItemIndicator>
                    <Check className="size-4 text-brand" strokeWidth={2.5} />
                  </Menu.ItemIndicator>
                </Menu.RadioItem>
              );
            })}
          </Menu.RadioGroup>
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  );
}

/** Photo on a solid amber block, a round badge, a sharp application card, and the figures. */
function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div className="relative">
        {/* Solid amber block, offset behind the photo */}
        <div aria-hidden className="absolute -top-4 -right-4 h-2/3 w-2/3 rounded-2xl bg-amber sm:-top-5 sm:-right-5" />
        {/* Grid of dots in the opposite corner — flat, no blur */}
        <svg aria-hidden className="absolute -bottom-6 -left-6 h-28 w-28 text-divider" viewBox="0 0 112 112">
          {Array.from({ length: 36 }).map((_, i) => (
            <circle key={i} cx={8 + (i % 6) * 19} cy={8 + Math.floor(i / 6) * 19} r="2.25" fill="currentColor" />
          ))}
        </svg>

        <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-surface-2">
          <Image
            src="/hero-student.jpg"
            alt="A student smiling at his laptop"
            fill
            priority
            sizes="(min-width: 1024px) 480px, (min-width: 640px) 448px, 100vw"
            className="object-cover"
          />
        </div>

        <span className="absolute top-10 -left-5 flex size-12 items-center justify-center rounded-full bg-fg-heading text-white sm:-left-7 sm:size-14">
          <CalendarDays className="size-5" />
        </span>

        {/* Application card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.9, ease }}
          className="absolute right-4 bottom-4 left-4 sm:right-auto sm:-left-10 sm:w-72"
        >
          <div className="rounded-xl border border-line bg-card p-3.5 shadow-lift">
            <div className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand type-body-sm-semibold text-white">
                FL
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate type-body-sm-semibold text-fg-heading">Frontend Intern</p>
                <p className="truncate type-caption text-fg-caption">Lagos · Hybrid · 6 months</p>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
              <span className="type-caption text-fg-caption">Application</span>
              <span className="inline-flex items-center gap-1 rounded-md bg-success-100 px-2 py-0.5 type-caption-medium text-success-700">
                <Check className="size-3" strokeWidth={3} /> Accepted
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Bracket + figures */}
      <div aria-hidden className="relative mx-auto mt-10 h-10 w-[82%]">
        <span className="absolute top-0 left-1/2 h-px w-6 -translate-x-1/2 bg-fg-heading" />
        <span className="absolute top-0 bottom-0 left-1/2 w-px bg-fg-heading" />
        <span className="absolute right-0 bottom-0 left-0 h-px bg-fg-heading" />
        {["left-0", "left-[10%]", "left-[90%]", "left-full"].map((pos) => (
          <span key={pos} className={`absolute -bottom-[3px] size-1.5 -translate-x-1/2 bg-fg-heading ${pos}`} />
        ))}
      </div>
      <dl className="mx-auto mt-4 grid w-[82%] grid-cols-2 text-center">
        <div>
          <dt className="sr-only">Cost to students</dt>
          <dd className="type-stat-lg text-fg-heading">₦0</dd>
          <dd className="mt-1.5 type-caption text-fg-body">Cost to students</dd>
        </div>
        <div>
          <dt className="sr-only">Applications</dt>
          <dd className="type-stat-lg text-fg-heading">1-click</dd>
          <dd className="mt-1.5 type-caption text-fg-body">Applications</dd>
        </div>
      </dl>
    </div>
  );
}
