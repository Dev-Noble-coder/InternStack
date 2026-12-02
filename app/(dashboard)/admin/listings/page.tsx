"use client";

import { useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import { Briefcase, CalendarClock, Clock, MapPin, Plus, Users, XCircle } from "lucide-react";
import {
  useAdminCompanies,
  useAdminListings,
  useCloseListing,
  useCreateListing,
  useExpireListing,
} from "@/app/hooks/useAdmin";
import { useDebounce } from "@/app/hooks/useDebounce";
import { PageHeader } from "@/app/components/page-header";
import { DataTable, type Column } from "@/app/components/data-table";
import { StatusPill } from "@/app/components/status-pill";
import { Modal } from "@/app/components/modal";
import { ConfirmModal } from "@/app/components/action-dialogs";
import { Tabs } from "@/app/components/ui/tabs";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Field } from "@/app/components/ui/field";
import { Input } from "@/app/components/ui/input";
import { Select } from "@/app/components/ui/select";
import { Textarea } from "@/app/components/ui/textarea";
import type { Listing, WorkMode } from "@/app/types/listing";
import { apiErrorMessage } from "@/app/lib/api-error";
import { SearchInput } from "@/app/features/admin/part-a/search-input";

type ListingForm = {
  companyId: string;
  title: string;
  description: string;
  location: string;
  workMode: WorkMode;
  internshipType: string;
  requirements: string;
  skills: string;
  openings: number;
  applicationDeadline: string;
};

const emptyForm: ListingForm = {
  companyId: "",
  title: "",
  description: "",
  location: "Lagos",
  workMode: "onsite",
  internshipType: "6-Month SIWES",
  requirements: "",
  skills: "",
  openings: 1,
  applicationDeadline: "",
};

const tabs = [
  { id: "all", label: "All" },
  { id: "published", label: "Published" },
  { id: "closed", label: "Closed" },
  { id: "expired", label: "Expired" },
];

const companyName = (item: Listing) =>
  (typeof item.companyId === "object" ? item.companyId : null)?.name || "Company";

const deadlineLabel = (item: Listing) =>
  item.applicationDeadline ? new Date(item.applicationDeadline).toLocaleDateString() : "Rolling";

export default function AdminListingsPage() {
  const [activeTab, setActiveTab] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 350);

  // Modals state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [closeReason, setCloseReason] = useState("");
  const [expireTarget, setExpireTarget] = useState<Listing | null>(null);

  const [form, setForm] = useState<ListingForm>(emptyForm);

  const { data: listingsData, isLoading } = useAdminListings({
    page,
    limit: 15,
    status: activeTab === "all" ? undefined : activeTab,
    search: debouncedSearch.trim() || undefined,
  });

  const { data: companiesData } = useAdminCompanies({ limit: 100 });
  const companies = companiesData?.items || [];

  const { mutateAsync: createListing, isPending: isCreating } = useCreateListing();
  const { mutateAsync: closeListing, isPending: isClosing } = useCloseListing();
  const { mutateAsync: expireListing, isPending: isExpiring } = useExpireListing();

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.companyId || !form.title) {
      toast.error("Please select a company and provide a title");
      return;
    }

    try {
      await createListing({
        companyId: form.companyId,
        title: form.title,
        description: form.description,
        locations: [form.location],
        workMode: form.workMode,
        internshipType: form.internshipType,
        requirements: form.requirements.split("\n").filter((r) => r.trim()),
        skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
        openings: Number(form.openings),
        applicationDeadline: form.applicationDeadline || undefined,
        status: "published",
      });
      toast.success("Listing created and published!");
      setCreateModalOpen(false);
      setForm(emptyForm);
    } catch (err: unknown) {
      toast.error(apiErrorMessage(err, "Failed to create listing"));
    }
  };

  const handleCloseConfirm = async () => {
    if (!selectedListing) return;
    try {
      await closeListing({
        id: selectedListing._id,
        closeReason: closeReason.trim() || undefined,
      });
      toast.success("Listing closed successfully");
      setCloseModalOpen(false);
      setSelectedListing(null);
      setCloseReason("");
    } catch (err: unknown) {
      toast.error(apiErrorMessage(err, "Failed to close listing"));
    }
  };

  const handleExpire = async (listing: Listing) => {
    try {
      await expireListing(listing._id);
      toast.success("Listing marked as expired");
      setExpireTarget(null);
    } catch (err: unknown) {
      toast.error(apiErrorMessage(err, "Failed to expire listing"));
    }
  };

  const openClose = (item: Listing) => {
    setSelectedListing(item);
    setCloseModalOpen(true);
  };

  const items = listingsData?.items || [];
  const pagination = listingsData?.pagination;

  const rowActions = (item: Listing, full = false) =>
    item.status === "published" ? (
      <div className={full ? "grid grid-cols-2 gap-2" : "flex items-center justify-end gap-2"}>
        <Button variant="outline" size="sm" onClick={() => openClose(item)}>
          Close
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setExpireTarget(item)}>
          Expire
        </Button>
      </div>
    ) : null;

  const columns: Column<Listing>[] = [
    {
      key: "title",
      header: "Listing",
      render: (item) => (
        <div className="min-w-0 max-w-sm">
          <p className="truncate type-body-sm-semibold text-fg-heading">{item.title}</p>
          <p className="truncate type-caption text-fg-caption">{companyName(item)}</p>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (item) => <StatusPill status={item.status} />,
    },
    {
      key: "workMode",
      header: "Work mode",
      render: (item) => (
        <Badge tone="outline" className="capitalize">
          {item.workMode || "Onsite"}
        </Badge>
      ),
    },
    {
      key: "openings",
      header: "Slots",
      render: (item) => (
        <span className="type-body-sm-medium text-fg-heading">{item.openings || 1} slots</span>
      ),
    },
    {
      key: "deadline",
      header: "Deadline",
      render: (item) => <span className="type-caption text-fg-caption">{deadlineLabel(item)}</span>,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      render: (item) => rowActions(item),
    },
  ];

  const renderMobileCard = (item: Listing) => (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate type-body-sm-semibold text-fg-heading">{item.title}</p>
          <p className="truncate type-caption text-fg-caption">{companyName(item)}</p>
        </div>
        <StatusPill status={item.status} />
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 type-caption text-fg-caption [&_svg]:size-3.5">
        <span className="inline-flex items-center gap-1 capitalize">
          <MapPin /> {item.workMode || "Onsite"}
        </span>
        <span className="inline-flex items-center gap-1">
          <Users /> {item.openings || 1} slots
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock /> {deadlineLabel(item)}
        </span>
      </div>
      {rowActions(item, true)}
    </div>
  );

  const set = <K extends keyof ListingForm>(key: K, value: ListingForm[K]) =>
    setForm({ ...form, [key]: value });

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        title="Listings"
        description="Create, publish and close SIWES placement opportunities across partner companies."
        actions={
          <Button onClick={() => setCreateModalOpen(true)}>
            <Plus /> New listing
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={items}
        keyExtractor={(item) => item._id}
        isLoading={isLoading}
        emptyIcon={<Briefcase />}
        emptyTitle="No listings found"
        emptyDescription="Create a new listing to start receiving student applications."
        pagination={pagination}
        onPageChange={(p) => setPage(p)}
        renderMobileCard={renderMobileCard}
        toolbar={
          <div className="flex flex-col gap-3">
            <SearchInput
              label="Search listings"
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Search listings by title or description…"
            />
            <Tabs
              tabs={tabs.map((t) =>
                t.id === activeTab && pagination ? { ...t, count: pagination.total } : t,
              )}
              activeTab={activeTab}
              onChange={(tab) => {
                setActiveTab(tab);
                setPage(1);
              }}
            />
          </div>
        }
      />

      {/* Create listing */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        maxWidth="2xl"
        title="New internship listing"
        description="Publish a verified industrial training placement for students."
        footer={
          <>
            <Button variant="outline" type="button" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="create-listing-form" loading={isCreating}>
              {!isCreating && <Plus />} Create & publish
            </Button>
          </>
        }
      >
        <form id="create-listing-form" onSubmit={handleCreateSubmit} className="space-y-6">
          <section className="space-y-4">
            <h4 className="type-label text-fg-caption">The role</h4>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Employer / company" htmlFor="listing-company" required>
                <Select
                  id="listing-company"
                  required
                  value={form.companyId}
                  onChange={(e) => set("companyId", e.target.value)}
                  placeholder="Select company..."
                  options={companies.map((c) => ({ value: c._id, label: c.name }))}
                />
              </Field>
              <Field label="Position title" htmlFor="listing-title" required>
                <Input
                  id="listing-title"
                  required
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="e.g. Backend Engineering Intern"
                />
              </Field>
            </div>
            <Field label="Job description" htmlFor="listing-description" required>
              <Textarea
                id="listing-description"
                rows={3}
                required
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Overview of the role, daily tasks and mentorship structure..."
              />
            </Field>
          </section>

          <section className="space-y-4">
            <h4 className="type-label text-fg-caption">Logistics</h4>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Location / state" htmlFor="listing-location">
                <Input
                  id="listing-location"
                  value={form.location}
                  onChange={(e) => set("location", e.target.value)}
                  placeholder="e.g. Lagos, Abuja"
                />
              </Field>
              <Field label="Work mode" htmlFor="listing-workmode">
                <Select
                  id="listing-workmode"
                  value={form.workMode}
                  onChange={(e) => set("workMode", e.target.value as WorkMode)}
                  options={[
                    { value: "onsite", label: "Onsite" },
                    { value: "remote", label: "Remote" },
                    { value: "hybrid", label: "Hybrid" },
                  ]}
                />
              </Field>
              <Field label="Openings" htmlFor="listing-openings">
                <Input
                  id="listing-openings"
                  type="number"
                  min={1}
                  value={form.openings}
                  onChange={(e) => set("openings", parseInt(e.target.value) || 1)}
                />
              </Field>
            </div>
            <Field label="Application deadline" htmlFor="listing-deadline" hint="Leave empty for rolling applications.">
              <Input
                id="listing-deadline"
                type="date"
                icon={<CalendarClock />}
                value={form.applicationDeadline}
                onChange={(e) => set("applicationDeadline", e.target.value)}
              />
            </Field>
          </section>

          <section className="space-y-4">
            <h4 className="type-label text-fg-caption">Requirements</h4>
            <Field label="Key requirements" htmlFor="listing-requirements" hint="One per line.">
              <Textarea
                id="listing-requirements"
                rows={3}
                value={form.requirements}
                onChange={(e) => set("requirements", e.target.value)}
                placeholder={"Must be in 300L or 400L\nKnowledge of JavaScript / Python\nStrong problem solving skills"}
              />
            </Field>
            <Field label="Skills" htmlFor="listing-skills" hint="Comma-separated.">
              <Input
                id="listing-skills"
                value={form.skills}
                onChange={(e) => set("skills", e.target.value)}
                placeholder="Node.js, PostgreSQL, Docker, Git"
              />
            </Field>
          </section>
        </form>
      </Modal>

      {/* Close listing */}
      <Modal
        isOpen={closeModalOpen}
        onClose={() => {
          setCloseModalOpen(false);
          setSelectedListing(null);
        }}
        maxWidth="md"
        title="Close listing"
        description="Closing this listing will notify all active applicants that the listing is closed."
        footer={
          <>
            <Button variant="outline" type="button" onClick={() => setCloseModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleCloseConfirm} loading={isClosing}>
              {!isClosing && <XCircle />} Close listing
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          {selectedListing && (
            <div className="rounded-xl border border-line bg-surface px-4 py-3">
              <p className="truncate type-body-sm-semibold text-fg-heading">{selectedListing.title}</p>
              <p className="truncate type-caption text-fg-caption">{companyName(selectedListing)}</p>
            </div>
          )}
          <Field label="Reason for closing" htmlFor="close-reason" hint="Optional.">
            <Input
              id="close-reason"
              value={closeReason}
              onChange={(e) => setCloseReason(e.target.value)}
              placeholder="e.g. Position filled / Slots exhausted"
            />
          </Field>
        </div>
      </Modal>

      {/* Expire listing */}
      <ConfirmModal
        isOpen={!!expireTarget}
        onClose={() => setExpireTarget(null)}
        onConfirm={() => expireTarget && handleExpire(expireTarget)}
        variant="danger"
        title="Expire this listing?"
        description={
          expireTarget
            ? `"${expireTarget.title}" will be marked as expired and stop accepting applications.`
            : ""
        }
        confirmLabel="Expire listing"
        isLoading={isExpiring}
      />
    </div>
  );
}
