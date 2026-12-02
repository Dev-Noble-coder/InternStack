"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowDown, BookOpen, Building2, Check, FileText, Rocket, UserCheck } from "lucide-react";
import { Button } from "@/app/components/ui/button";
import {
  ArrowPillClass,
  ArrowPillIcon,
  Container,
  SectionIntro,
  SectionLabel,
} from "@/app/features/landing/components/primitives";
import { Reveal, RevealGroup, RevealItem } from "@/app/features/landing/components/motion";
import { CallToAction } from "@/app/features/landing/components/sections";

const steps = [
  {
    number: "01",
    ribbon: "Start",
    icon: UserCheck,
    title: "Create Your Profile",
    description:
      "Sign up in seconds. Tell InternStack your school, department, skill set, and SIWES duration. We use this to personalise everything from your CV to the companies we recommend.",
    highlights: ["Free to join", "2-minute setup", "Fully personalised"],
  },
  {
    number: "02",
    ribbon: "Build",
    icon: FileText,
    title: "Generate Your CV",
    description:
      "Our AI-powered builder transforms your projects, coursework, and skills into a professional, industry-ready CV. No design skills needed just fill in your details and export.",
    highlights: ["ATS-friendly format", "Multiple templates", "Instant PDF export"],
  },
  {
    number: "03",
    ribbon: "Log",
    icon: BookOpen,
    title: "Master Your Logbook",
    description:
      "Stop struggling with logbook entries. InternStack guides you through daily and weekly entries, auto-formats them to meet ITF and university standards, and reminds you of submission deadlines.",
    highlights: ["ITF-compliant entries", "Deadline reminders", "Supervisor-ready reports"],
  },
  {
    number: "04",
    ribbon: "Find",
    icon: Building2,
    title: "Discover SIWES Companies",
    description:
      "Browse our verified database of tech companies that actively accept SIWES students. Filter by location, department, and stack. See exactly what each company requires and how to apply.",
    highlights: ["Verified listings", "Filter by skills & location", "Direct application paths"],
  },
  {
    number: "05",
    ribbon: "Launch",
    icon: Rocket,
    title: "Deploy Your Career",
    description:
      "Apply with confidence. Track your applications, follow up with companies, and complete your SIWES journey with a portfolio that speaks for itself ready for the job market.",
    highlights: ["Application tracking", "Portfolio showcase", "Post-SIWES job-readiness"],
  },
];

export function HowItWorks() {
  return (
    <>
      <HowItWorksHero />
      <StepsList />
      <CallToAction />
    </>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Hero — title left, intro right, then an index of the five steps                            */
/* ------------------------------------------------------------------------------------------ */

function HowItWorksHero() {
  return (
    <section>
      <Container className="pt-14 pb-16 sm:pt-20 lg:pt-24">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-16">
          <RevealGroup immediate stagger={0.08}>
            <RevealItem>
              <SectionLabel>Simple. Structured. Yours.</SectionLabel>
            </RevealItem>
            <RevealItem as="h1" className="mt-6 type-hero text-fg-heading">
              How <strong className="font-bold">InternStack</strong>
              <br />
              works
            </RevealItem>
          </RevealGroup>
          <RevealGroup immediate stagger={0.08} className="lg:pb-3">
            <RevealItem as="p" className="type-lead text-fg-body">
              Five clear steps that take you from &quot;I don&apos;t know where to start&quot; to a
              completed, confident SIWES journey. No more guesswork, just progress.
            </RevealItem>
            <RevealItem className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link href="/sign-in?mode=register" className={ArrowPillClass()}>
                Get started — it&apos;s free
                <ArrowPillIcon />
              </Link>
              <Button asChild variant="outline" className="h-12 rounded-full px-6 shadow-none">
                <a href="#steps">
                  See the 5 steps <ArrowDown />
                </a>
              </Button>
            </RevealItem>
          </RevealGroup>
        </div>

        {/* Index of the steps */}
        <RevealGroup
          as="ol"
          stagger={0.06}
          className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-3 lg:grid-cols-5"
        >
          {steps.map((step) => (
            <RevealItem as="li" key={step.number} className="bg-background last:col-span-2 sm:last:col-span-2 lg:last:col-span-1">
              <a href={`#step-${step.number}`} className="group flex h-full flex-col gap-3 px-5 py-6 transition-colors hover:bg-card">
                <span className="type-label text-fg-caption">{step.number}</span>
                <span className="flex items-center gap-2 type-h4 text-fg-heading">
                  <step.icon className="size-4 text-amber-700" />
                  {step.ribbon}
                </span>
                <span className="type-body-sm text-fg-body transition-colors group-hover:text-fg-heading">{step.title}</span>
              </a>
            </RevealItem>
          ))}
        </RevealGroup>
      </Container>
    </section>
  );
}

/* ------------------------------------------------------------------------------------------ */
/* Steps — a sticky heading with a progress rail on the left, the steps on the right          */
/* ------------------------------------------------------------------------------------------ */

function StepsList() {
  const listRef = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: listRef, offset: ["start 70%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  return (
    <section id="steps" className="scroll-mt-24 border-y border-line bg-surface py-20 sm:py-28">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionIntro
              label="The blueprint"
              title="Your 5-step SIWES blueprint"
              description="The framework to go from lost student to industry-ready professional."
            />
            <div aria-hidden className="mt-10 hidden h-1 w-full max-w-xs overflow-hidden rounded-full bg-line lg:block">
              <motion.div className="h-full origin-left bg-amber" style={{ scaleX: reduce ? 1 : progress }} />
            </div>
          </div>

          {/* Flash-card stack: each card sticks a little lower than the one before, so as you
              scroll the next card slides up over it and the earlier ones peek out above. */}
          <ol ref={listRef} className="flex flex-col gap-4 [--stack-top:5.5rem] lg:[--stack-top:7.5rem]">
            {steps.map((step, i) => (
              <li
                key={step.number}
                className="sticky"
                style={{
                  top: `calc(var(--stack-top) + ${i * 14}px)`,
                  // Keeps each card's offset when the stack reaches the end of the list,
                  // instead of all of them collapsing onto the same line.
                  marginBottom: (steps.length - 1 - i) * 14,
                  zIndex: i + 1,
                }}
              >
                <Reveal y={24}>
                  <article
                    id={`step-${step.number}`}
                    className="scroll-mt-28 rounded-2xl border border-line bg-card p-6 shadow-[0_-10px_30px_-16px_rgb(20_26_51/0.18)] transition-transform duration-500 sm:p-8"
                    style={{ rotate: `${i % 2 === 0 ? -0.6 : 0.6}deg` }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-11 items-center justify-center rounded-full bg-amber text-fg-heading">
                          <step.icon className="size-5" />
                        </span>
                        <span className="rounded-full border border-line px-3 py-1 type-caption-medium text-fg-body">
                          Step {step.number} · {step.ribbon}
                        </span>
                      </div>
                      <span aria-hidden className="type-numeral leading-none text-surface-2">
                        {step.number}
                      </span>
                    </div>
                    <h3 className="mt-6 type-title text-fg-heading">{step.title}</h3>
                    <p className="mt-2 max-w-xl type-body-sm text-fg-body">{step.description}</p>
                    <ul className="mt-6 flex flex-wrap gap-2 border-t border-dashed border-line pt-5">
                      {step.highlights.map((highlight) => (
                        <li
                          key={highlight}
                          className="flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 type-caption-medium text-fg-heading"
                        >
                          <Check className="size-3.5 text-success-500" strokeWidth={3} />
                          {highlight}
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
