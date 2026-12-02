"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  BellRing,
  Briefcase,
  Building2,
  Check,
  ClipboardCheck,
  Compass,
  FileText,
  GraduationCap,
  Link2,
  MapPin,
  MousePointerClick,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/app/lib/utils";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Container, SectionIntro } from "@/app/features/landing/components/primitives";
import { Reveal, RevealGroup, RevealItem, ease } from "@/app/features/landing/components/motion";

/* ------------------------------------------------------------------------------------------ */
/* Why us — five numbered reasons, one highlighted at a time                                  */
/* ------------------------------------------------------------------------------------------ */

const reasons = [
  { title: "Verified placements", text: "Every listing is checked before it goes live — no dead ends." },
  { title: "A profile that speaks", text: "Turn class projects into work companies understand." },
  { title: "Paperwork, handled", text: "Clear steps that meet ITF and school requirements." },
  { title: "One-click apply", text: "Apply with your saved profile and CV in seconds." },
  { title: "Track to placement", text: "Follow every application until it's confirmed." },
];

export function WhyUs() {
  const [active, setActive] = useState(1);
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <SectionIntro
          label="Why InternStack"
          title={
            <>
              Why students
              <br />
              choose us
            </>
          }
        />
        <RevealGroup
          as="ol"
          stagger={0.07}
          className="mt-14 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 lg:grid-cols-5"
        >
          {reasons.map((reason, i) => (
            <RevealItem as="li" key={reason.title} className="text-center">
              <div onMouseEnter={() => setActive(i)}>
                {/* The numeral is cut off halfway, as if sinking under the line */}
                <div aria-hidden className="h-[2.75rem] overflow-hidden lg:h-[3.4rem]">
                  <span
                    className={cn(
                      "block type-numeral transition-colors duration-300",
                      active === i ? "text-brand" : "text-divider",
                    )}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3 className="mt-5 type-h4 text-fg-heading">{reason.title}</h3>
                <p className="mx-auto mt-2 max-w-52 type-body-sm text-fg-body">{reason.text}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* The difference — copy on the left, a 2×2 of cards on the right                             */
/* ------------------------------------------------------------------------------------------ */

const differences: { title: string; text: string; icon: LucideIcon; filled: boolean }[] = [
  {
    title: "No more “empty” CV",
    text: "Turn class projects and side experiments into a profile companies can read at a glance.",
    icon: FileText,
    filled: true,
  },
  {
    title: "No more paperwork chaos",
    text: "Know what to fill, where to sign and when to submit — aligned with ITF and your school.",
    icon: ClipboardCheck,
    filled: false,
  },
  {
    title: "No more guessing",
    text: "A verified directory of companies that take SIWES students, with what they require.",
    icon: Compass,
    filled: false,
  },
  {
    title: "No more ghosting",
    text: "See when your application is reviewed, accepted, or confirmed — in real time.",
    icon: BellRing,
    filled: true,
  },
];

export function Difference() {
  return (
    <section className="bg-card py-16 sm:py-24">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="lg:pt-6">
            <SectionIntro
              label="What changes"
              title="The InternStack difference"
              description="SIWES shouldn't feel like a maze. Every year students lose weeks to guesswork — here is what we take off your plate."
            />
            <Reveal delay={0.2} className="mt-8">
              <Button asChild variant="outline" className="rounded-full px-5">
                <Link href="/how-it-works">
                  Read the full guide <ArrowRight />
                </Link>
              </Button>
            </Reveal>
          </div>

          <RevealGroup stagger={0.08} className="grid gap-4 sm:grid-cols-2">
            {differences.map((item) => (
              <RevealItem
                key={item.title}
                className={cn(
                  "group relative flex min-h-64 flex-col overflow-hidden rounded-2xl p-6 sm:p-7",
                  item.filled ? "bg-brand text-white" : "border border-line bg-surface",
                )}
              >
                <CornerArcs className={item.filled ? "text-white/10" : "text-line"} />
                <h3 className={cn("relative type-title", item.filled ? "text-white" : "text-fg-heading")}>{item.title}</h3>
                <p className={cn("relative mt-3 max-w-64 type-body-sm", item.filled ? "text-white/75" : "text-fg-body")}>
                  {item.text}
                </p>
                <item.icon
                  aria-hidden
                  strokeWidth={1.25}
                  className={cn(
                    "relative mt-auto ml-auto size-16 translate-y-1 transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:-rotate-6",
                    item.filled ? "text-amber" : "text-brand",
                  )}
                />
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* How it works — steps on the right, a product view on the left that follows the step        */
/* ------------------------------------------------------------------------------------------ */

const steps = [
  {
    icon: UserRound,
    title: "Create your profile",
    text: "Tell us your school, department, skills and SIWES period. Add your CV once.",
    tag: "Build your profile",
  },
  {
    icon: Search,
    title: "Discover verified slots",
    text: "Browse placements that match your field, location and dates — or submit one you found.",
    tag: "Browse placements",
  },
  {
    icon: MousePointerClick,
    title: "Apply and track",
    text: "Apply in one click, then follow every application through to a confirmed placement.",
    tag: "Track applications",
  },
];

export function HowItWorks() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (paused || reduce) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % steps.length), 5000);
    return () => window.clearInterval(id);
  }, [paused, reduce]);

  return (
    <section className="py-20 sm:py-28">
      <Container>
        <SectionIntro
          align="center"
          label="Simple steps"
          title="How it works"
          description="No spreadsheets of company emails. No chasing HODs. Three steps from sign-up to placement."
        />

        <div
          className="mt-16 grid items-center gap-12 lg:grid-cols-2 lg:gap-20"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <Reveal>
            <StepVisual active={active} />
          </Reveal>

          <ol className="relative flex flex-col">
            {/* The rail, with the active segment drawn darker */}
            <span aria-hidden className="absolute top-0 bottom-0 left-0 w-0.5 rounded-full bg-line" />
            <motion.span
              aria-hidden
              className="absolute left-0 w-0.5 rounded-full bg-fg-heading"
              animate={{ top: `${(active / steps.length) * 100}%`, height: `${100 / steps.length}%` }}
              transition={{ duration: 0.5, ease }}
            />
            {steps.map((step, i) => {
              const on = i === active;
              return (
                <li key={step.title}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-current={on ? "step" : undefined}
                    className="flex w-full gap-5 py-7 pr-2 pl-7 text-left outline-none focus-visible:bg-surface-2 sm:pl-8"
                  >
                    <span
                      className={cn(
                        "flex size-12 shrink-0 items-center justify-center rounded-2xl border transition-colors duration-300",
                        on ? "border-amber bg-amber text-fg-heading" : "border-line bg-card text-fg-body",
                      )}
                    >
                      <step.icon className="size-5" />
                    </span>
                    <span>
                      <span
                        className={cn(
                          "block type-title transition-colors",
                          on ? "text-fg-heading" : "text-fg-caption",
                        )}
                      >
                        {step.title}
                      </span>
                      <span className={cn("mt-2 block type-body-sm transition-colors", on ? "text-fg-body" : "text-fg-caption")}>
                        {step.text}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </Container>
    </section>
  );
}

/** A flat, simplified product screen for the active step. */
function StepVisual({ active }: { active: number }) {
  return (
    <div className="relative mx-auto w-full max-w-lg">
      <div className="rounded-2xl border border-line bg-surface-2 p-4 sm:p-6">
        <div className="relative h-[22rem] overflow-hidden rounded-xl border border-line bg-card sm:h-[24rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease }}
              className="absolute inset-0 p-5 sm:p-6"
            >
              {active === 0 && <ProfileScreen />}
              {active === 1 && <ListingsScreen />}
              {active === 2 && <TrackScreen />}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      {/* Tag + a hand-drawn arrow that leaves its left edge and curls down into the screen */}
      <div className="absolute -top-5 right-6 flex items-start sm:right-10">
        <svg aria-hidden viewBox="0 0 64 64" className="mt-3 -mr-1 hidden h-14 w-14 text-fg-heading sm:block">
          <motion.path
            key={`line-${active}`}
            d="M60 12 C 38 6, 16 14, 14 32 C 13 41, 15 48, 19 55"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.55, ease }}
          />
          <motion.path
            key={`head-${active}`}
            d="M11 49 L 19.5 56 L 25.5 47"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2, delay: 0.5 }}
          />
        </svg>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={active}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease }}
            className="rounded-full bg-amber px-4 py-2 type-caption-medium whitespace-nowrap text-fg-heading"
          >
            {steps[active].tag}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

function ScreenTitle({ children }: { children: string }) {
  return <p className="type-h4 text-fg-heading">{children}</p>;
}

function ProfileScreen() {
  const rows = [
    ["Institution", "University of Lagos"],
    ["Department", "Computer Science"],
    ["SIWES period", "Jun – Nov 2026"],
  ];
  return (
    <div className="flex h-full flex-col">
      <ScreenTitle>Your profile</ScreenTitle>
      <div className="mt-4 flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-full bg-brand-50 type-body-sm-semibold text-brand">
          TA
        </span>
        <div>
          <p className="type-body-sm-semibold text-fg-heading">Tolu Adeyemi</p>
          <p className="type-caption text-fg-caption">400 level · Lagos</p>
        </div>
      </div>
      <dl className="mt-5 divide-y divide-line rounded-xl border border-line">
        {rows.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-3 px-3.5 py-2.5">
            <dt className="type-caption text-fg-caption">{k}</dt>
            <dd className="truncate type-caption-medium text-fg-heading">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {["React", "Python", "Figma", "SQL"].map((s) => (
          <span key={s} className="rounded-md bg-surface-2 px-2 py-0.5 type-caption-medium text-fg-body">
            {s}
          </span>
        ))}
      </div>
      <div className="mt-auto flex items-center justify-between rounded-xl bg-surface px-3.5 py-3">
        <span className="flex items-center gap-2 type-caption-medium text-fg-heading">
          <FileText className="size-4 text-brand" /> CV_Tolu.pdf
        </span>
        <span className="flex items-center gap-1 type-caption-medium text-success-700">
          <Check className="size-3.5" /> Ready to apply
        </span>
      </div>
    </div>
  );
}

function ListingsScreen() {
  const listings = [
    ["Frontend Intern", "Lagos · Hybrid"],
    ["Data Analyst Intern", "Abuja · On-site"],
    ["Product Design Intern", "Remote"],
    ["IT Support Intern", "Ibadan · On-site"],
  ];
  return (
    <div className="flex h-full flex-col">
      <ScreenTitle>Placements for you</ScreenTitle>
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-line px-3 py-2">
        <Search className="size-4 text-fg-caption" />
        <span className="type-caption text-fg-caption">Software, Lagos</span>
      </div>
      <ul className="mt-3 grid grid-cols-2 gap-2.5">
        {listings.map(([title, meta], i) => (
          <li key={title} className="rounded-xl border border-line p-3">
            <span
              className={cn(
                "flex size-8 items-center justify-center rounded-lg",
                i % 2 ? "bg-amber-50 text-amber-700" : "bg-brand-50 text-brand",
              )}
            >
              <Briefcase className="size-4" />
            </span>
            <p className="mt-2.5 truncate type-caption-medium text-fg-heading">{title}</p>
            <p className="mt-0.5 flex items-center gap-1 truncate type-caption text-fg-caption">
              <MapPin className="size-3" />
              {meta}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TrackScreen() {
  const stages = ["Applied", "Reviewed", "Accepted", "Placement confirmed"];
  return (
    <div className="flex h-full flex-col">
      <ScreenTitle>Frontend Intern · Lagos</ScreenTitle>
      <p className="mt-1 type-caption text-fg-caption">Applied 3 days ago</p>
      <ol className="mt-6 flex flex-col gap-4">
        {stages.map((stage, i) => {
          const done = i < 3;
          return (
            <li key={stage} className="flex items-center gap-3">
              <span
                className={cn(
                  "flex size-7 items-center justify-center rounded-full",
                  done ? "bg-success-500 text-white" : "border border-dashed border-divider text-fg-caption",
                )}
              >
                {done ? <Check className="size-3.5" strokeWidth={3} /> : <span className="type-caption">{i + 1}</span>}
              </span>
              <span className={cn("type-body-sm-medium", done ? "text-fg-heading" : "text-fg-caption")}>{stage}</span>
            </li>
          );
        })}
      </ol>
      <div className="mt-auto rounded-xl bg-success-100 px-3.5 py-3 type-caption-medium text-success-700">
        Accepted — confirm your start date to lock in the placement.
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Audiences — tabs for students and companies                                                */
/* ------------------------------------------------------------------------------------------ */

const audiences = [
  {
    id: "students",
    label: "For students",
    icon: GraduationCap,
    pitch: "Start your SIWES the easy way",
    pitchText: "Free to join. Set up in two minutes.",
    cta: { label: "Get started", href: "/sign-in?mode=register" },
    features: [
      { icon: ShieldCheck, title: "Verified listings", text: "Only companies that accept SIWES students, with their real requirements." },
      { icon: MousePointerClick, title: "One-click apply", text: "Your profile and CV go with every application — no retyping." },
      { icon: BarChart3, title: "Live tracking", text: "See each application move from applied to confirmed placement." },
      { icon: Link2, title: "Share a lead", text: "Found a placement elsewhere? Submit the link and we'll verify it." },
    ],
  },
  {
    id: "companies",
    label: "For companies",
    icon: Building2,
    pitch: "Hire interns with less admin",
    pitchText: "Tell us what roles you have open.",
    cta: { label: "Partner with us", href: "/contact-us" },
    features: [
      { icon: Users, title: "Curated talent", text: "Students with complete profiles, CVs and the skills you asked for." },
      { icon: ClipboardCheck, title: "Structured vetting", text: "Applications arrive scored on profile, CV, skills and eligibility." },
      { icon: Sparkles, title: "Employer brand", text: "Be the company the next generation of professionals starts with." },
      { icon: Scale, title: "ITF-aligned", text: "Placements follow Industrial Training Fund requirements from day one." },
    ],
  },
];

export function Audiences() {
  const [tab, setTab] = useState(audiences[0].id);
  const current = audiences.find((a) => a.id === tab) ?? audiences[0];

  return (
    <section className="bg-card py-16 sm:py-24">
      <Container>
        <SectionIntro
          align="center"
          label="Who it's for"
          title="Built for both sides of SIWES"
          description="Students get a clear path to placement. Companies get prepared interns without the paperwork."
        />

        <div role="tablist" className="mx-auto mt-12 flex max-w-xl border-b border-line">
          {audiences.map((a) => {
            const on = a.id === tab;
            return (
              <button
                key={a.id}
                role="tab"
                type="button"
                aria-selected={on}
                onClick={() => setTab(a.id)}
                className={cn(
                  "relative flex flex-1 items-center justify-center gap-2 pb-4 type-body-sm-semibold transition-colors outline-none focus-visible:text-brand",
                  on ? "text-fg-heading" : "text-fg-caption hover:text-fg-body",
                )}
              >
                <a.icon className={cn("size-4", on ? "text-amber" : "")} />
                {a.label}
                {on && (
                  <motion.span
                    layoutId="audience-tab"
                    className="absolute inset-x-0 -bottom-px h-0.5 bg-fg-heading"
                    transition={{ duration: 0.35, ease }}
                  />
                )}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={current.id}
            role="tabpanel"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease }}
            className="mt-12 grid gap-8 lg:grid-cols-[18rem_1fr] lg:gap-14"
          >
            <div className="flex flex-col items-start rounded-2xl border border-line bg-surface p-6 sm:p-7 lg:self-start">
              <h3 className="type-h3 text-fg-heading">{current.pitch}</h3>
              <p className="mt-2 type-body-sm text-fg-body">{current.pitchText}</p>
              <Button asChild size="sm" className="mt-6 rounded-full px-4">
                <Link href={current.cta.href}>{current.cta.label}</Link>
              </Button>
            </div>
            <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
              {current.features.map((f) => (
                <li key={f.title} className="flex gap-4">
                  <f.icon className="mt-0.5 size-5 shrink-0 text-brand" strokeWidth={1.75} />
                  <div>
                    <h4 className="type-h4 text-fg-heading">{f.title}</h4>
                    <p className="mt-1.5 type-body-sm text-fg-body">{f.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Closing banner — one solid panel, copy left, a product card breaking out on the right       */
/* ------------------------------------------------------------------------------------------ */

export function CallToAction() {
  return (
    <section className="pt-16 pb-20 sm:pt-28 sm:pb-28">
      <Container>
        <Reveal>
          <div className="relative grid overflow-hidden rounded-2xl bg-brand lg:grid-cols-2 lg:overflow-visible lg:[clip-path:inset(-3rem_0_0_0_round_0_0_14px_14px)]">
            <GridLines />
            <div className="relative flex flex-col justify-center px-6 py-12 sm:px-12 sm:py-16">
              <h2 className="type-section text-white">
                Start your SIWES
                <br />
                for free today
              </h2>
              <p className="mt-4 max-w-sm type-body text-white/70">
                Create your profile once and apply to verified placements across Nigeria.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="rounded-full bg-card px-6 text-fg-heading shadow-none hover:bg-amber-50">
                  <Link href="/sign-in?mode=register">
                    Create free account <ArrowRight />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="ghost"
                  className="rounded-full border border-white/25 px-6 text-white hover:bg-white/10 hover:text-white"
                >
                  <Link href="/contact-us">Talk to us</Link>
                </Button>
              </div>
            </div>

            {/* Product card: sits low and rises past the top edge on wide screens */}
            {/* In normal flow, so its height sets the banner's and nothing is ever cut off */}
            <div className="relative hidden lg:block">
              <div className="-mt-10 mr-12 ml-6 rounded-t-2xl border border-b-0 border-white/20 bg-card p-6 pb-8">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="type-caption text-fg-caption">Good morning</p>
                    <p className="type-h3 text-fg-heading">Tolu Adeyemi</p>
                  </div>
                  <span className="flex size-11 items-center justify-center rounded-full bg-amber type-body-sm-semibold text-fg-heading">
                    TA
                  </span>
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-surface-2 p-4">
                    <p className="type-caption text-fg-caption">Profile</p>
                    <p className="mt-1 type-stat text-fg-heading">92%</p>
                  </div>
                  <div className="rounded-xl bg-surface-2 p-4">
                    <p className="type-caption text-fg-caption">Applications</p>
                    <p className="mt-1 type-stat text-fg-heading">4</p>
                  </div>
                </div>
                <ul className="mt-4 divide-y divide-line">
                  {(
                    [
                      ["Frontend Intern", "Lagos", "Accepted", "success"],
                      ["Data Analyst Intern", "Abuja", "Under review", "purple"],
                      ["IT Support Intern", "Ibadan", "Applied", "info"],
                    ] as const
                  ).map(([role, place, status, tone]) => (
                    <li key={role} className="flex items-center justify-between gap-3 py-3">
                      <span className="min-w-0">
                        <span className="block truncate type-body-sm-semibold text-fg-heading">{role}</span>
                        <span className="block type-caption text-fg-caption">{place}</span>
                      </span>
                      <Badge tone={tone} dot className="px-3 py-1">
                        {status}
                      </Badge>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex items-center gap-3 rounded-xl border border-success-500/25 bg-success-100 px-3.5 py-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-success-500 text-white">
                    <Check className="size-4" strokeWidth={3} />
                  </span>
                  <span className="min-w-0">
                    <span className="block type-body-sm-semibold text-success-700">Next: confirm your start date</span>
                    <span className="block truncate type-caption text-success-700/80">Frontend Intern · Lagos</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Flat line-art decorations                                                                  */
/* ------------------------------------------------------------------------------------------ */

/** Concentric quarter-circles in a card's top-right corner. */
function CornerArcs({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 160 160" className={cn("pointer-events-none absolute -top-px -right-px size-40", className)}>
      {[40, 70, 100, 130, 160].map((r) => (
        <path key={r} d={`M ${160 - r} 0 A ${r} ${r} 0 0 0 160 ${r}`} fill="none" stroke="currentColor" strokeWidth="1" />
      ))}
    </svg>
  );
}

/** A faint square grid across the closing banner. */
function GridLines() {
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full text-white/[0.06]">
      <defs>
        <pattern id="cta-grid" width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#cta-grid)" />
    </svg>
  );
}
