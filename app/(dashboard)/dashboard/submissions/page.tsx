"use client";

import React, { useState } from "react";
import { Link2, MapPin, Radio, Send, Sparkles } from "lucide-react";
import toast from "react-hot-toast";
import { useStudentSubmissions, useSubmitListing } from "@/app/hooks/useStudent";
import type { ListingSubmission } from "@/app/types/student";
import { PageHeader } from "@/app/components/page-header";
import { DataTable, type Column } from "@/app/components/data-table";
import { StatusPill } from "@/app/components/status-pill";
import { SuccessModal } from "@/app/components/action-dialogs";
import { Button } from "@/app/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Field } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { Textarea } from "@/app/components/ui/textarea";
import { Select } from "@/app/components/ui/select";
import { Tabs } from "@/app/components/ui/tabs";
import { getApiError } from "@/app/lib/api-error";
import { SuggestionChips } from "@/app/features/student/suggestion-chips";

const emptyManualForm = {
  title: "",
  company: "",
  description: "",
  location: "",
  // workMode: "onsite",
  internshipType: "SIWES",
  startPeriod: "",
  endPeriod: "",
  deadline: "",
  requirements: "",
  skills: "",
  applicationUrl: "",
};

// Smart role suggestions based on role title
function getRoleSuggestions(title: string) {
  const t = title.toLowerCase();
  if (t.includes("front") || t.includes("react") || t.includes("web") || t.includes("vue") || t.includes("angular")) {
    return {
      skills: ["React", "JavaScript", "TypeScript", "HTML5/CSS3", "Tailwind CSS", "Next.js", "Git", "REST APIs"],
      requirements: ["React", "JavaScript", "Git", "Responsive UI", "SIWES Enrolled", "HTML/CSS"],
    };
  }
  if (t.includes("back") || t.includes("node") || t.includes("django") || t.includes("laravel") || t.includes("api") || t.includes("server")) {
    return {
      skills: ["Node.js", "Python", "Express.js", "PostgreSQL", "MongoDB", "REST APIs", "Docker", "Git"],
      requirements: ["Node.js", "Python", "REST APIs", "SQL / Databases", "Git", "SIWES Enrolled"],
    };
  }
  if (t.includes("data") || t.includes("ai") || t.includes("ml") || t.includes("analyst") || t.includes("machine") || t.includes("intelligence")) {
    return {
      skills: ["Python", "SQL", "Pandas", "Power BI", "Data Analysis", "Excel", "Machine Learning", "Git"],
      requirements: ["Python", "SQL", "Data Analysis", "Statistics", "Excel", "SIWES Enrolled"],
    };
  }
  if (t.includes("design") || t.includes("ui") || t.includes("ux") || t.includes("product design")) {
    return {
      skills: ["Figma", "UI/UX Design", "Wireframing", "Prototyping", "Design Systems", "User Research", "Adobe XD"],
      requirements: ["Figma", "UI/UX Design", "Wireframing", "Design Portfolio", "SIWES Enrolled"],
    };
  }
  if (t.includes("mobile") || t.includes("flutter") || t.includes("android") || t.includes("ios") || t.includes("react native") || t.includes("app")) {
    return {
      skills: ["Flutter", "React Native", "Dart", "JavaScript", "Mobile UI", "REST APIs", "Git", "Firebase"],
      requirements: ["Flutter", "React Native", "Mobile UI", "REST APIs", "Git", "SIWES Enrolled"],
    };
  }
  if (t.includes("devops") || t.includes("cloud") || t.includes("security") || t.includes("cyber") || t.includes("linux")) {
    return {
      skills: ["Linux", "AWS", "Docker", "Git", "CI/CD", "Bash Scripting", "Networking", "Kubernetes"],
      requirements: ["Linux", "Cloud (AWS)", "Docker", "Networking", "Git", "SIWES Enrolled"],
    };
  }
  // Default general suggestions
  return {
    skills: ["React", "JavaScript", "Python", "Node.js", "SQL", "Git", "Figma", "HTML/CSS", "Tailwind CSS"],
    requirements: ["JavaScript", "Python", "Git & GitHub", "Problem Solving", "SIWES Enrolled", "HTML/CSS"],
  };
}

const splitList = (value: string) =>
  value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

/** Adds the value to a comma-separated list, or removes it if present (case-insensitive). */
const toggleInList = (list: string, value: string) => {
  const current = splitList(list);
  const index = current.findIndex((s) => s.toLowerCase() === value.toLowerCase());
  const updated = index >= 0 ? current.filter((_, idx) => idx !== index) : [...current, value];
  return updated.join(", ");
};

const submissionTitle = (item: ListingSubmission) =>
  item.extractedData?.title ||
  item.manualData?.title ||
  (item.sourceUrl ? item.sourceUrl.replace(/^https?:\/\//, "").slice(0, 32) + "..." : "Submitted Lead");

const submissionCompany = (item: ListingSubmission) =>
  item.extractedData?.companyName || item.manualData?.companyName || "Unknown Company";

export default function StudentSubmissionsPage() {
  const [submissionType, setSubmissionType] = useState<"url" | "manual">("url");
  const [urlInput, setUrlInput] = useState("");
  const [manualForm, setManualForm] = useState(emptyManualForm);

  const [page, setPage] = useState(1);
  const [successModalOpen, setSuccessModalOpen] = useState(false);

  const { data: submissionsData, isLoading: isLoadingSubmissions } = useStudentSubmissions({
    page,
    limit: 10,
  });

  const { mutateAsync: submitListing, isPending: isSubmitting } = useSubmitListing();

  const suggestions = getRoleSuggestions(manualForm.title);
  const selectedSkillsList = splitList(manualForm.skills);
  const selectedReqsList = splitList(manualForm.requirements);

  const toggleSkill = (skillName: string) =>
    setManualForm((prev) => ({ ...prev, skills: toggleInList(prev.skills, skillName) }));

  const toggleRequirement = (reqText: string) =>
    setManualForm((prev) => ({
      ...prev,
      requirements: toggleInList(prev.requirements, reqText),
    }));

  const setField =
    (key: keyof typeof emptyManualForm) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setManualForm({ ...manualForm, [key]: e.target.value });

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) {
      toast.error("Please enter a valid job URL");
      return;
    }

    try {
      await submitListing({
        type: "url",
        sourceUrl: urlInput.trim(),
      });
      setUrlInput("");
      setSuccessModalOpen(true);
    } catch (err: unknown) {
      toast.error(getApiError(err).message || "Failed to submit lead. Please try again.");
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualForm.title || !manualForm.company) {
      toast.error("Please provide at least the position title and company name");
      return;
    }

    const skillsArray = manualForm.skills.trim()
      ? manualForm.skills.split(",").map((s) => s.trim()).filter(Boolean)
      : manualForm.requirements.trim()
        ? manualForm.requirements.split(",").map((s) => s.trim()).filter(Boolean)
        : [];

    const requirementsStr = manualForm.requirements.trim() || manualForm.skills.trim();

    try {
      await submitListing({
        type: "manual",
        company: manualForm.company.trim(),
        title: manualForm.title.trim(),
        description: manualForm.description.trim(),
        location: manualForm.location.trim(),
        // workMode: manualForm.workMode,
        internshipType: manualForm.internshipType,
        startPeriod: manualForm.startPeriod || undefined,
        endPeriod: manualForm.endPeriod || undefined,
        deadline: manualForm.deadline || undefined,
        requirements: requirementsStr,
        skills: skillsArray,
        applicationUrl: manualForm.applicationUrl.trim() || undefined,
      });
      setManualForm(emptyManualForm);
      setSuccessModalOpen(true);
    } catch (err: unknown) {
      toast.error(getApiError(err).message || "Failed to submit listing. Please try again.");
    }
  };

  const submissions = submissionsData?.items || [];
  const pagination = submissionsData?.pagination;
  const isPolling = submissions.some((s) => s.status === "pending" || s.status === "processing");

  const typeBadge = (item: ListingSubmission) => (
    <Badge tone={item.type === "url" ? "info" : "neutral"}>
      {item.type === "url" ? "Web link" : "Manual form"}
    </Badge>
  );

  const columns: Column<ListingSubmission>[] = [
    {
      key: "title",
      header: "Opportunity",
      render: (item) => (
        <div className="min-w-0 max-w-sm">
          <p className="line-clamp-1 type-body-sm-semibold text-fg-heading">{submissionTitle(item)}</p>
          <p className="truncate type-caption text-fg-caption">{submissionCompany(item)}</p>
        </div>
      ),
    },
    { key: "type", header: "Type", render: typeBadge },
    {
      key: "status",
      header: "Status",
      render: (item) => (
        <div className="flex flex-col items-start gap-1">
          <StatusPill status={item.status} />
          {item.adminNote && (
            <p className="max-w-xs type-caption text-error-700">{item.adminNote}</p>
          )}
        </div>
      ),
    },
    {
      key: "createdAt",
      header: "Submitted",
      render: (item) => (
        <span className="whitespace-nowrap type-body-sm text-fg-body">
          {new Date(item.createdAt).toLocaleDateString()}
        </span>
      ),
    },
  ];

  const renderMobileCard = (item: ListingSubmission) => (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="line-clamp-2 type-body-sm-semibold text-fg-heading">{submissionTitle(item)}</p>
          <p className="truncate type-caption text-fg-caption">{submissionCompany(item)}</p>
        </div>
        {typeBadge(item)}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <StatusPill status={item.status} />
        <span className="type-caption text-fg-caption">
          {new Date(item.createdAt).toLocaleDateString()}
        </span>
      </div>
      {item.adminNote && <p className="type-caption text-error-700">{item.adminNote}</p>}
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Contribute"
        title="Submit an internship lead"
        description="Found an industrial training or SIWES opening elsewhere? Submit it to help fellow students. Our AI crawler extracts the details automatically."
      />

      <Card>
        <CardHeader className="flex-col sm:flex-row sm:items-center">
          <div className="min-w-0">
            <CardTitle>New submission</CardTitle>
            <CardDescription>Paste a link for automatic extraction, or fill in the details yourself.</CardDescription>
          </div>
          <Tabs
            tabs={[
              { id: "url", label: "Paste a link" },
              { id: "manual", label: "Manual entry" },
            ]}
            activeTab={submissionType}
            onChange={(id) => setSubmissionType(id as "url" | "manual")}
            className="shrink-0"
          />
        </CardHeader>
        <CardContent>
          {submissionType === "url" ? (
            <form onSubmit={handleUrlSubmit} className="flex max-w-2xl flex-col gap-5">
              <div className="flex items-start gap-3 rounded-xl bg-amber-50 p-4">
                <Sparkles className="mt-0.5 size-4 shrink-0 text-amber-700" />
                <p className="type-body-sm text-fg-body">
                  Paste any job opening link (LinkedIn, X, company career portals). Our crawler extracts the
                  job title, company, requirements and deadline for review.
                </p>
              </div>

              <Field label="Opportunity link" htmlFor="sub-url" required>
                <Input
                  id="sub-url"
                  type="url"
                  required
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://company.com/careers/internship-2026..."
                  icon={<Link2 />}
                />
              </Field>

              <Button type="submit" loading={isSubmitting} className="self-start">
                {!isSubmitting && <Send />}
                Extract &amp; submit lead
              </Button>
            </form>
          ) : (
            <form onSubmit={handleManualSubmit} className="flex max-w-3xl flex-col gap-5">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field label="Position / role title" htmlFor="sub-title" required>
                  <Input
                    id="sub-title"
                    required
                    value={manualForm.title}
                    onChange={setField("title")}
                    placeholder="e.g. Frontend Developer Intern"
                  />
                </Field>
                <Field label="Company name" htmlFor="sub-company" required>
                  <Input
                    id="sub-company"
                    required
                    value={manualForm.company}
                    onChange={setField("company")}
                    placeholder="e.g. Example Technologies"
                  />
                </Field>
              </div>

              <Field label="Job description & summary" htmlFor="sub-description">
                <Textarea
                  id="sub-description"
                  rows={3}
                  value={manualForm.description}
                  onChange={setField("description")}
                  placeholder="Provide a short description of the internship opportunity..."
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field label="Location / state" htmlFor="sub-location">
                  <Input
                    id="sub-location"
                    value={manualForm.location}
                    onChange={setField("location")}
                    placeholder="e.g. Lagos, Abuja, Port Harcourt"
                    icon={<MapPin />}
                  />
                </Field>
                <Field label="Internship type" htmlFor="sub-type">
                  <Select
                    id="sub-type"
                    value={manualForm.internshipType}
                    onChange={setField("internshipType")}
                    options={[
                      { value: "SIWES", label: "SIWES" },
                      { value: "3-Month SIWES", label: "3-Month SIWES" },
                      { value: "6-Month SIWES", label: "6-Month SIWES" },
                      { value: "1-Year IT", label: "1-Year IT" },
                      { value: "Direct Internship", label: "Direct Internship" },
                    ]}
                  />
                </Field>
                {/* Work Mode - commented out for now, will be added later */}
              </div>

              <div className="flex flex-col gap-2">
                <Field label="Requirements" htmlFor="sub-requirements">
                  <Input
                    id="sub-requirements"
                    value={manualForm.requirements}
                    onChange={setField("requirements")}
                    placeholder="e.g. React, JavaScript, Git (or click suggestions below)"
                  />
                </Field>
                <SuggestionChips
                  label="Suggested requirements — click to add or remove, or type above."
                  suggestions={suggestions.requirements}
                  isSelected={(req) => selectedReqsList.some((r) => r.toLowerCase() === req.toLowerCase())}
                  onToggle={toggleRequirement}
                />
              </div>

              <div className="flex flex-col gap-2">
                <Field label="Skills (comma-separated)" htmlFor="sub-skills">
                  <Input
                    id="sub-skills"
                    value={manualForm.skills}
                    onChange={setField("skills")}
                    placeholder="e.g. React, JavaScript, Git (or click suggestions below)"
                  />
                </Field>
                <SuggestionChips
                  label="Suggested skills for this role — click to add or remove, or type above."
                  suggestions={suggestions.skills}
                  isSelected={(skill) => selectedSkillsList.some((s) => s.toLowerCase() === skill.toLowerCase())}
                  onToggle={toggleSkill}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field label="Start period" htmlFor="sub-start">
                  <Input id="sub-start" type="date" value={manualForm.startPeriod} onChange={setField("startPeriod")} />
                </Field>
                <Field label="End period" htmlFor="sub-end">
                  <Input id="sub-end" type="date" value={manualForm.endPeriod} onChange={setField("endPeriod")} />
                </Field>
                <Field label="Application deadline" htmlFor="sub-deadline">
                  <Input id="sub-deadline" type="date" value={manualForm.deadline} onChange={setField("deadline")} />
                </Field>
              </div>

              <Field label="External application link" htmlFor="sub-apply-url" hint="Optional">
                <Input
                  id="sub-apply-url"
                  type="url"
                  value={manualForm.applicationUrl}
                  onChange={setField("applicationUrl")}
                  placeholder="https://example.com/apply"
                  icon={<Link2 />}
                />
              </Field>

              <Button type="submit" loading={isSubmitting} className="self-start">
                {!isSubmitting && <Send />}
                Submit opportunity
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="type-h3 text-fg-heading">My submitted opportunities</h2>
            <p className="mt-1 type-body-sm text-fg-caption">
              Live updates as our crawler extracts and administrators approve your submissions into listings.
            </p>
          </div>
          {isPolling && (
            <Badge tone="info">
              <Radio className="animate-pulse" />
              Checking for updates
            </Badge>
          )}
        </div>

        <DataTable
          columns={columns}
          data={submissions}
          keyExtractor={(item) => item._id}
          isLoading={isLoadingSubmissions}
          emptyTitle="No submissions yet"
          emptyDescription="When you submit an internship URL or manual lead, it will appear here for tracking."
          pagination={pagination}
          onPageChange={(p) => setPage(p)}
          renderMobileCard={renderMobileCard}
        />
      </section>

      <SuccessModal
        isOpen={successModalOpen}
        onClose={() => setSuccessModalOpen(false)}
        title="Lead Submitted Successfully!"
        message="Thank you for contributing! Our crawler has queued your submission for processing and verification."
        actionLabel="Done"
      />
    </div>
  );
}
