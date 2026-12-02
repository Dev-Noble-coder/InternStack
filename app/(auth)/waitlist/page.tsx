"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  FileText,
  Hourglass,
  MessageCircle,
  NotebookPen,
} from "lucide-react";
import toast from "react-hot-toast";
import { supabase } from "@/app/lib/supabase";
import { LogoMark } from "@/app/components/logo";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Field } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { ease } from "@/app/features/landing/components/motion";
import { AuthShell, type AuthPanelContent } from "@/app/features/auth/auth-shell";
import { CheckTiles, ChoiceGroup, RadioChips } from "@/app/features/auth/waitlist/choices";
import { SchoolCombobox } from "@/app/features/auth/waitlist/school-combobox";
import {
  CHALLENGES,
  DEPARTMENTS,
  DURATIONS,
  LEVELS,
  SOURCES,
} from "@/app/features/auth/waitlist/options";

/**
 * Signups are paused while the current list is shortlisted. While false, the form is shown
 * disabled and submitting only explains that it's closed. Flip to true to reopen it; the
 * Supabase insert below is ready.
 */
const WAITLIST_OPEN = false;

interface FormData {
  email: string;
  fullName: string;
  whatsappNumber: string;
  university: string;
  otherUniversity?: string;
  level: string;
  department: string;
  otherDepartment?: string;
  duration: string;
  challenges: string[];
  source: string;
  otherSource?: string;
}

const perks = [
  { icon: FileText, title: "AI CV Builder", text: "Tech-ready resumes in minutes." },
  { icon: NotebookPen, title: "Logbook Assistant", text: "Error-free daily entries that meet ITF standards." },
  { icon: BadgeCheck, title: "Verified Directory", text: "Direct access to top tech companies accepting interns." },
];

const panel: AuthPanelContent = {
  eyebrow: "Early access",
  title: "Stop guessing. Start building.",
  description:
    "InternStack is the ultimate engine for Nigerian students to master their SIWES journey. Secure your spot and be the first to know when we launch (soon)!",
  points: perks.map((perk) => `${perk.title}: ${perk.text}`),
};

export default function WaitlistPage() {
  const [formData, setFormData] = useState<FormData>({
    email: "",
    fullName: "",
    whatsappNumber: "",
    university: "",
    otherUniversity: "",
    level: "",
    department: "",
    otherDepartment: "",
    duration: "",
    challenges: [],
    source: "",
    otherSource: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleChallengeChange = (challenge: string) => {
    setFormData((prev) => ({
      ...prev,
      challenges: prev.challenges.includes(challenge)
        ? prev.challenges.filter((c) => c !== challenge)
        : [...prev.challenges, challenge],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!WAITLIST_OPEN) {
      toast.error("Signups are currently closed for shortlisting.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { error: supabaseError } = await supabase.from("waitlist").insert([
        {
          email: formData.email,
          full_name: formData.fullName,
          whatsapp_number: formData.whatsappNumber,
          university: formData.university === "Other" ? formData.otherUniversity : formData.university,
          department: formData.department === "Other" ? formData.otherDepartment : formData.department,
          current_level: formData.level,
          siwes_duration: formData.duration,
          challenges: formData.challenges,
          referral_source: formData.source === "Other" ? formData.otherSource : formData.source,
        },
      ]);

      if (supabaseError) throw supabaseError;

      setIsSubmitted(true);
      window.scrollTo({ top: 0 });
      toast.success("Successfully joined the waitlist!");
    } catch (err) {
      console.error("Submission error:", err);
      const message = (err as { message?: string } | null)?.message;
      setError(message || "An unexpected error occurred. Please try again.");
      toast.error("Failed to join waitlist. Please check your details.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <AuthShell
        icon={
          <motion.span
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5, ease, delay: 0.15 }}
            className="text-success-500"
          >
            <CheckCircle2 />
          </motion.span>
        }
        eyebrow="You're on the list"
        title="Thanks for joining!"
        description="We've received your details and we can't wait to have you on board. We'll reach out to you soon with next steps and exclusive early-bird updates."
        panel={panel}
      >
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4 shadow-card">
            <LogoMark />
            <p className="type-body-sm-medium text-fg-body">
              InternStack | Build your career, layer by layer.
            </p>
          </div>
          <Button asChild size="lg" className="w-full sm:w-auto sm:self-start">
            <Link href="/">
              Back to home
              <ArrowRight className="transition-transform group-hover/button:translate-x-0.5" />
            </Link>
          </Button>
        </div>
      </AuthShell>
    );
  }

  const set = <K extends keyof FormData>(key: K, value: FormData[K]) =>
    setFormData((prev) => ({ ...prev, [key]: value }));

  return (
    <AuthShell
      width="wide"
      eyebrow="SIWES 2026 waitlist"
      title="Shortlisting in progress..."
      description={
        <>
          Stop guessing and start building. InternStack is the ultimate engine for Nigerian students
          to master their SIWES journey.
        </>
      }
      panel={panel}
    >
      <div className="flex flex-col gap-6">
        {!WAITLIST_OPEN && (
          <div className="flex gap-3.5 rounded-2xl border border-amber-100 bg-amber-50 p-4 sm:p-5">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-amber text-fg-heading">
              <Hourglass className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="type-h4 text-fg-heading">Waitlist is currently closed.</p>
              <p className="mt-1 type-body-sm text-fg-body">
                We are currently shortlisting students who have already joined the waitlist. We want
                to focus on providing the best experience for our early users first. Please check
                back another time or follow us for updates.
              </p>
            </div>
          </div>
        )}

        {/* The brand panel lists the perks on large screens; phones and tablets get them here. */}
        <div className="lg:hidden">
          <p className="type-body-sm-medium text-fg-heading">
            By joining the waitlist, you&apos;ll get early access to:
          </p>
          <ul className="mt-3 grid gap-2.5 sm:grid-cols-3">
            {perks.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-3 rounded-2xl border border-line bg-card p-3.5 shadow-card sm:flex-col">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand">
                  <Icon className="size-4" />
                </span>
                <div className="min-w-0">
                  <p className="type-body-sm-semibold text-fg-heading">{title}</p>
                  <p className="mt-0.5 type-caption text-fg-caption">{text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-4 type-body-sm-medium text-amber-700">
            Secure your spot and be the first to know when we launch (soon)!
          </p>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-info-100 bg-info-100/50 p-4">
          <MessageCircle className="mt-0.5 size-4 shrink-0 text-info-500" />
          <p className="type-body-sm text-fg-body">
            If you encounter any issue while filling the form, contact us via{" "}
            <a
              href="https://wa.me/2347075688609"
              target="_blank"
              rel="noopener noreferrer"
              className="type-body-sm-semibold text-info-700 underline underline-offset-4"
            >
              07075688609 on WhatsApp
            </a>
            .
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5" aria-disabled={!WAITLIST_OPEN || undefined}>
          {!WAITLIST_OPEN && (
            <div className="flex items-center gap-2">
              <Badge tone="amber" dot>
                Preview
              </Badge>
              <span className="type-caption text-fg-caption">
                The form opens again once shortlisting is done.
              </span>
            </div>
          )}

          {error && (
            <div role="alert" className="flex items-start gap-3 rounded-2xl border border-error-100 bg-error-100 p-4">
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-error-500" />
              <p className="type-body-sm text-error-700">{error}</p>
            </div>
          )}

          <fieldset disabled={!WAITLIST_OPEN || isSubmitting} className="flex min-w-0 flex-col gap-5">
            <FormSection step={1} title="About you" description="How we'll reach you when your spot opens.">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Email address" htmlFor="wl-email" required>
                  <Input
                    id="wl-email"
                    required
                    type="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={(e) => set("email", e.target.value)}
                    placeholder="your@email.com"
                  />
                </Field>
                <Field label="Full name" htmlFor="wl-name" required>
                  <Input
                    id="wl-name"
                    required
                    type="text"
                    autoComplete="name"
                    value={formData.fullName}
                    onChange={(e) => set("fullName", e.target.value)}
                    placeholder="John Doe"
                  />
                </Field>
                <Field label="WhatsApp number" htmlFor="wl-whatsapp" required className="sm:col-span-2">
                  <Input
                    id="wl-whatsapp"
                    required
                    type="tel"
                    autoComplete="tel"
                    value={formData.whatsappNumber}
                    onChange={(e) => set("whatsappNumber", e.target.value)}
                    placeholder="e.g. +234 812 345 6789"
                  />
                </Field>
              </div>
            </FormSection>

            <FormSection step={2} title="Your studies" description="Where you study and when your SIWES runs.">
              <Field label="University" htmlFor="wl-university" required>
                <SchoolCombobox
                  id="wl-university"
                  value={formData.university}
                  onChange={(val) => set("university", val)}
                  disabled={!WAITLIST_OPEN || isSubmitting}
                />
              </Field>
              {formData.university === "Other" && (
                <EaseIn>
                  <Input
                    required
                    type="text"
                    aria-label="Your university"
                    placeholder="Please specify your university..."
                    value={formData.otherUniversity}
                    onChange={(e) => set("otherUniversity", e.target.value)}
                  />
                </EaseIn>
              )}

              <ChoiceGroup legend="Department" required>
                <RadioChips
                  name="department"
                  required
                  options={DEPARTMENTS}
                  value={formData.department}
                  onChange={(val) => set("department", val)}
                />
                {formData.department === "Other" && (
                  <EaseIn>
                    <Input
                      required
                      type="text"
                      aria-label="Your department"
                      placeholder="Please specify your department..."
                      value={formData.otherDepartment}
                      onChange={(e) => set("otherDepartment", e.target.value)}
                    />
                  </EaseIn>
                )}
              </ChoiceGroup>

              <div className="grid gap-5 sm:grid-cols-2">
                <ChoiceGroup legend="Current level / year" required>
                  <RadioChips
                    name="level"
                    required
                    options={LEVELS}
                    value={formData.level}
                    onChange={(val) => set("level", val)}
                  />
                </ChoiceGroup>
                <ChoiceGroup legend="SIWES duration" required>
                  <RadioChips
                    name="duration"
                    required
                    options={DURATIONS}
                    value={formData.duration}
                    onChange={(val) => set("duration", val)}
                  />
                </ChoiceGroup>
              </div>
            </FormSection>

            <FormSection step={3} title="SIWES and you" description="Helps us build the right things first.">
              <ChoiceGroup
                legend="What is your biggest challenge with SIWES right now?"
                hint="Pick all that apply."
                required
              >
                <CheckTiles
                  options={CHALLENGES}
                  values={formData.challenges}
                  onToggle={handleChallengeChange}
                />
              </ChoiceGroup>

              <ChoiceGroup legend="How did you hear about InternStack?" required>
                <RadioChips
                  name="source"
                  required
                  options={SOURCES}
                  value={formData.source}
                  onChange={(val) => set("source", val)}
                />
                {formData.source === "Other" && (
                  <EaseIn>
                    <Input
                      required
                      type="text"
                      aria-label="Where you heard about us"
                      placeholder="Please tell us where..."
                      value={formData.otherSource}
                      onChange={(e) => set("otherSource", e.target.value)}
                    />
                  </EaseIn>
                )}
              </ChoiceGroup>
            </FormSection>
          </fieldset>

          {WAITLIST_OPEN ? (
            <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
              Join the waitlist
              {!isSubmitting && (
                <ArrowRight className="transition-transform group-hover/button:translate-x-0.5" />
              )}
            </Button>
          ) : (
            <Button type="button" size="lg" variant="secondary" className="w-full" disabled>
              <Hourglass /> Shortlist in progress...
            </Button>
          )}
        </form>
      </div>
    </AuthShell>
  );
}

/** One titled card of the waitlist form. */
function FormSection({
  step,
  title,
  description,
  children,
}: {
  step: number;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-line bg-card shadow-card">
      <header className="flex items-start gap-3 border-b border-line px-4 py-4 sm:px-6">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand type-caption-medium text-white">
          {step}
        </span>
        <div className="min-w-0">
          <h2 className="type-h4 text-fg-heading">{title}</h2>
          <p className="type-caption text-fg-caption">{description}</p>
        </div>
      </header>
      <div className="flex flex-col gap-6 p-4 sm:p-6">{children}</div>
    </section>
  );
}

/** A "please specify" input easing in under its choice. */
function EaseIn({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease }}
    >
      {children}
    </motion.div>
  );
}
