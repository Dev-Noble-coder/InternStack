"use client";

import type { FormEvent } from "react";
import { Building2, Globe } from "lucide-react";
import { cn } from "@/app/lib/utils";
import { Field } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { Textarea } from "@/app/components/ui/textarea";

export type CompanyFormState = {
  name: string;
  website: string;
  logo: string;
  industry: string;
  state: string;
  city: string;
  description: string;
};

export const emptyCompanyForm: CompanyFormState = {
  name: "",
  website: "",
  logo: "",
  industry: "Technology",
  state: "Lagos",
  city: "Ikeja",
  description: "",
};

/** The company's logo in a rounded square, or a building icon when it has none. */
export function CompanyLogo({
  name,
  logo,
  className,
}: {
  name: string;
  logo?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-line bg-amber-50 text-amber-700 [&_svg]:size-5",
        className,
      )}
    >
      {logo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={logo} alt={name} className="size-full object-cover" />
      ) : (
        <Building2 />
      )}
    </span>
  );
}

/** The create/edit company form. Submit buttons live in the modal footer (`form={id}`). */
export function CompanyForm({
  id,
  form,
  onChange,
  onSubmit,
  withPlaceholders = false,
}: {
  id: string;
  form: CompanyFormState;
  onChange: (next: CompanyFormState) => void;
  onSubmit: (e: FormEvent) => void;
  withPlaceholders?: boolean;
}) {
  const set = (key: keyof CompanyFormState) => (value: string) => onChange({ ...form, [key]: value });
  const ph = (text: string) => (withPlaceholders ? text : undefined);

  return (
    <form id={id} onSubmit={onSubmit} className="flex flex-col gap-6">
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 type-label text-fg-caption">Identity</legend>
        <Field label="Company legal / brand name" htmlFor={`${id}-name`} required>
          <Input
            id={`${id}-name`}
            required
            value={form.name}
            onChange={(e) => set("name")(e.target.value)}
            placeholder={ph("e.g. Paystack, Andela, Dangote")}
          />
        </Field>
        <Field label="Industry" htmlFor={`${id}-industry`}>
          <Input
            id={`${id}-industry`}
            value={form.industry}
            onChange={(e) => set("industry")(e.target.value)}
            placeholder={ph("e.g. Technology, Banking, Oil & Gas")}
          />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Official website" htmlFor={`${id}-website`}>
            <Input
              id={`${id}-website`}
              type="url"
              icon={<Globe />}
              value={form.website}
              onChange={(e) => set("website")(e.target.value)}
              placeholder={ph("https://company.com")}
            />
          </Field>
          <Field label="Logo image URL" htmlFor={`${id}-logo`} hint="Optional">
            <Input
              id={`${id}-logo`}
              type="url"
              value={form.logo}
              onChange={(e) => set("logo")(e.target.value)}
              placeholder={ph("https://.../logo.png")}
            />
          </Field>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 type-label text-fg-caption">Location</legend>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="State / region" htmlFor={`${id}-state`}>
            <Input
              id={`${id}-state`}
              value={form.state}
              onChange={(e) => set("state")(e.target.value)}
              placeholder={ph("e.g. Lagos, Rivers, Abuja")}
            />
          </Field>
          <Field label="City" htmlFor={`${id}-city`}>
            <Input
              id={`${id}-city`}
              value={form.city}
              onChange={(e) => set("city")(e.target.value)}
              placeholder={ph("e.g. Ikeja, Lekki, Victoria Island")}
            />
          </Field>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-4">
        <legend className="mb-3 type-label text-fg-caption">About</legend>
        <Field label="Company description" htmlFor={`${id}-description`}>
          <Textarea
            id={`${id}-description`}
            rows={3}
            value={form.description}
            onChange={(e) => set("description")(e.target.value)}
            placeholder={ph("Brief overview of company operations and industry...")}
          />
        </Field>
      </fieldset>
    </form>
  );
}
