"use client";

import React, { useState, type ReactNode } from "react";
import { CalendarRange, GraduationCap, Save, Sparkles, UserRound } from "lucide-react";
import type { StudentProfile } from "@/app/types/student";
import { cn } from "@/app/lib/utils";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent } from "@/app/components/ui/card";
import { Field } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { Select } from "@/app/components/ui/select";
import { Textarea } from "@/app/components/ui/textarea";
import { ChipInput } from "@/app/features/student/chip-input";

export type ProfileFormValues = {
  phone: string;
  bio: string;
  institution: string;
  matricNumber: string;
  faculty: string;
  department: string;
  level: string;
  internshipType: string;
  internshipStartPeriod: string;
  internshipEndPeriod: string;
  skills: string[];
  preferredLocations: string[];
};

function initialFormData(profile?: StudentProfile) {
  return {
    phone: profile?.phone || "",
    bio: profile?.bio || "",
    institution: profile?.institution || "",
    matricNumber: profile?.matricNumber || "",
    faculty: profile?.faculty || "",
    department: profile?.department || "",
    level: profile?.level || "300 Level",
    internshipType: profile?.internshipType || "6-Month SIWES",
    internshipStartPeriod: profile?.internshipStartPeriod
      ? profile.internshipStartPeriod.split("T")[0]
      : "",
    internshipEndPeriod: profile?.internshipEndPeriod
      ? profile.internshipEndPeriod.split("T")[0]
      : "",
  };
}

/** A titled form section: tinted icon, title, description, then its fields. */
export function FormSection({
  icon,
  tone,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  tone: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <div className="flex items-start gap-3 border-b border-line px-5 py-4 sm:px-6">
        <span
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5",
            tone,
          )}
        >
          {icon}
        </span>
        <div className="min-w-0">
          <h2 className="type-h4 text-fg-heading">{title}</h2>
          <p className="mt-0.5 type-caption text-fg-caption">{description}</p>
        </div>
      </div>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

/**
 * The student profile form. Seeded from `profile` once; remount it (via `key`) to reseed
 * when the saved profile changes.
 */
export function ProfileForm({
  profile,
  account,
  isSaving,
  onSubmit,
}: {
  profile?: StudentProfile;
  account: { name: string; email: string };
  isSaving: boolean;
  onSubmit: (values: ProfileFormValues) => void;
}) {
  const [formData, setFormData] = useState(() => initialFormData(profile));
  const [skills, setSkills] = useState<string[]>(profile?.skills || []);
  const [skillInput, setSkillInput] = useState("");
  const [preferredLocations, setPreferredLocations] = useState<string[]>(
    profile?.preferredLocations || [],
  );
  const [locationInput, setLocationInput] = useState("");

  const handleAddSkill = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ("key" in e && e.key !== "Enter") return;
    e.preventDefault();
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
      setSkillInput("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleAddLocation = (e: React.KeyboardEvent | React.MouseEvent) => {
    if ("key" in e && e.key !== "Enter") return;
    e.preventDefault();
    const loc = locationInput.trim();
    if (loc && !preferredLocations.includes(loc)) {
      setPreferredLocations([...preferredLocations, loc]);
      setLocationInput("");
    }
  };

  const handleRemoveLocation = (locToRemove: string) => {
    setPreferredLocations(preferredLocations.filter((l) => l !== locToRemove));
  };

  const set =
    (key: keyof typeof formData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setFormData({ ...formData, [key]: e.target.value });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ ...formData, skills, preferredLocations });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <FormSection
        icon={<UserRound />}
        tone="bg-brand-50 text-brand"
        title="Personal details"
        description="How employers and the placement committee reach you."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Full name" htmlFor="pf-name" hint="Managed in your account settings">
            <Input id="pf-name" value={account.name} disabled readOnly />
          </Field>
          <Field label="Email" htmlFor="pf-email">
            <Input id="pf-email" type="email" value={account.email} disabled readOnly />
          </Field>
          <Field label="Phone number" htmlFor="pf-phone" className="md:col-span-2">
            <Input
              id="pf-phone"
              type="tel"
              value={formData.phone}
              onChange={set("phone")}
              placeholder="e.g. +234 801 234 5678"
            />
          </Field>
          <Field
            label="Bio & professional objective"
            htmlFor="pf-bio"
            className="md:col-span-2"
          >
            <Textarea
              id="pf-bio"
              rows={4}
              value={formData.bio}
              onChange={set("bio")}
              placeholder="Tell recruiters about your interests, key academic achievements, and internship aspirations..."
            />
          </Field>
        </div>
      </FormSection>

      <FormSection
        icon={<GraduationCap />}
        tone="bg-amber-50 text-amber-700"
        title="Academic information"
        description="Institutional details required for SIWES endorsement."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field label="Institution" htmlFor="pf-institution" required className="md:col-span-2">
            <Input
              id="pf-institution"
              required
              value={formData.institution}
              onChange={set("institution")}
              placeholder="e.g. University of Lagos (UNILAG)"
            />
          </Field>
          <Field label="Matriculation / registration number" htmlFor="pf-matric" required>
            <Input
              id="pf-matric"
              required
              value={formData.matricNumber}
              onChange={set("matricNumber")}
              placeholder="e.g. 190408012"
            />
          </Field>
          <Field label="Current level" htmlFor="pf-level">
            <Select
              id="pf-level"
              value={formData.level}
              onChange={set("level")}
              options={["200 Level", "300 Level", "400 Level", "500 Level", "Post-Graduate"]}
            />
          </Field>
          <Field label="Faculty" htmlFor="pf-faculty">
            <Input
              id="pf-faculty"
              value={formData.faculty}
              onChange={set("faculty")}
              placeholder="e.g. Faculty of Engineering"
            />
          </Field>
          <Field label="Department / course of study" htmlFor="pf-department">
            <Input
              id="pf-department"
              value={formData.department}
              onChange={set("department")}
              placeholder="e.g. Computer Engineering"
            />
          </Field>
        </div>
      </FormSection>

      <FormSection
        icon={<CalendarRange />}
        tone="bg-info-100 text-info-500"
        title="Internship preferences"
        description="Your SIWES period and preferred work locations."
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Field label="Scheme / duration" htmlFor="pf-type">
              <Select
                id="pf-type"
                value={formData.internshipType}
                onChange={set("internshipType")}
                options={["3-Month SIWES", "6-Month SIWES", "1-Year IT"]}
              />
            </Field>
            <Field label="Preferred start" htmlFor="pf-start">
              <Input
                id="pf-start"
                type="date"
                value={formData.internshipStartPeriod}
                onChange={set("internshipStartPeriod")}
              />
            </Field>
            <Field label="Preferred end" htmlFor="pf-end">
              <Input
                id="pf-end"
                type="date"
                value={formData.internshipEndPeriod}
                onChange={set("internshipEndPeriod")}
              />
            </Field>
          </div>
          <ChipInput
            id="pf-locations"
            label="Preferred states / cities"
            placeholder="e.g. Lagos, Abuja — press Enter to add"
            value={locationInput}
            onValueChange={setLocationInput}
            onAdd={handleAddLocation}
            chips={preferredLocations}
            onRemove={handleRemoveLocation}
            tone="brand"
            emptyText="No preferred locations yet."
          />
        </div>
      </FormSection>

      <FormSection
        icon={<Sparkles />}
        tone="bg-purple-100 text-purple-500"
        title="Skills"
        description="Technical proficiencies and tools — used to suggest matching listings."
      >
        <ChipInput
          id="pf-skills"
          label="Key skills & tools"
          placeholder="e.g. React, AutoCAD, Python — press Enter to add"
          value={skillInput}
          onValueChange={setSkillInput}
          onAdd={handleAddSkill}
          chips={skills}
          onRemove={handleRemoveSkill}
          tone="amber"
          emptyText="Add a few skills so we can match you with relevant openings."
        />
      </FormSection>

      <div className="sticky bottom-4 z-10 flex justify-end">
        <Button type="submit" size="lg" loading={isSaving} className="w-full shadow-lift sm:w-auto">
          {!isSaving && <Save />}
          Save profile
        </Button>
      </div>
    </form>
  );
}
