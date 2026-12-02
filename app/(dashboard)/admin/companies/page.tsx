"use client";

import React, { useState } from "react";
import { Building2, CheckCircle2, ExternalLink, Globe, MapPin, Pencil, Plus, Search } from "lucide-react";
import toast from "react-hot-toast";
import { useAdminCompanies, useCreateCompany, useUpdateCompany } from "@/app/hooks/useAdmin";
import { useDebounce } from "@/app/hooks/useDebounce";
import type { Company } from "@/app/types/listing";
import { PageHeader } from "@/app/components/page-header";
import { DataTable, type Column } from "@/app/components/data-table";
import { Modal } from "@/app/components/modal";
import { ConfirmModal } from "@/app/components/action-dialogs";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import {
  CompanyForm,
  CompanyLogo,
  emptyCompanyForm,
  type CompanyFormState,
} from "@/app/features/admin/part-b/company-form";
import { CompanyDetailModal } from "@/app/features/admin/part-b/company-detail-modal";
import { getApiError } from "@/app/lib/api-error";
import { formatDate } from "@/app/lib/format";

export default function AdminCompaniesPage() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const debouncedSearch = useDebounce(search, 350);

  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [forceConfirmOpen, setForceConfirmOpen] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [detailCompany, setDetailCompany] = useState<Company | null>(null);

  const [form, setForm] = useState<CompanyFormState>(emptyCompanyForm);

  const { data: companiesData, isLoading } = useAdminCompanies({
    page,
    limit: 15,
    search: debouncedSearch.trim() || undefined,
  });

  const { mutateAsync: createCompany, isPending: isCreating } = useCreateCompany();
  const { mutateAsync: updateCompany, isPending: isUpdating } = useUpdateCompany();

  const handleCreateSubmit = async (e?: React.FormEvent, force: boolean = false) => {
    if (e) e.preventDefault();
    if (!form.name) {
      toast.error("Company name is required");
      return;
    }

    try {
      await createCompany({ data: form, force });
      toast.success("Company registered successfully!");
      setCreateModalOpen(false);
      setForceConfirmOpen(false);
      setForm(emptyCompanyForm);
    } catch (err: unknown) {
      const errRes = getApiError(err);
      if (errRes?.code === "COMPANY_NAME_SIMILAR" && !force) {
        setForceConfirmOpen(true);
      } else {
        toast.error(errRes?.message || "Failed to create company");
      }
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCompany) return;

    try {
      await updateCompany({ id: selectedCompany._id, data: form });
      toast.success("Company updated successfully!");
      setEditModalOpen(false);
      setSelectedCompany(null);
    } catch (err: unknown) {
      toast.error(getApiError(err)?.message || "Failed to update company");
    }
  };

  const openEdit = (company: Company) => {
    setSelectedCompany(company);
    setForm({
      name: company.name || "",
      website: company.website || "",
      logo: company.logo || "",
      industry: company.industry || "Technology",
      state: company.state || "Lagos",
      city: company.city || "",
      description: company.description || "",
    });
    setEditModalOpen(true);
  };

  const openCreate = () => {
    setForm(emptyCompanyForm);
    setCreateModalOpen(true);
  };

  const items = companiesData?.items || [];
  const pagination = companiesData?.pagination;

  const location = (item: Company) => `${item.city ? `${item.city}, ` : ""}${item.state || "Nigeria"}`;

  const editButton = (item: Company) => (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-label={`Edit ${item.name}`}
      onClick={(e) => {
        e.stopPropagation();
        openEdit(item);
      }}
    >
      <Pencil />
    </Button>
  );

  const columns: Column<Company>[] = [
    {
      key: "name",
      header: "Company",
      render: (item) => (
        <div className="flex min-w-0 items-center gap-3">
          <CompanyLogo name={item.name} logo={item.logo} />
          <div className="min-w-0">
            <p className="truncate type-body-sm-semibold text-fg-heading">{item.name}</p>
            <p className="truncate type-caption text-fg-caption">{item.industry || "Enterprise"}</p>
          </div>
        </div>
      ),
    },
    {
      key: "website",
      header: "Website",
      render: (item) =>
        item.website ? (
          <a
            href={item.website}
            target="_blank"
            rel="noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 type-body-sm-medium text-brand hover:underline"
          >
            <Globe className="size-3.5 text-fg-caption" />
            <span className="max-w-48 truncate">{item.website.replace(/^https?:\/\//, "")}</span>
            <ExternalLink className="size-3" />
          </a>
        ) : (
          <span className="type-body-sm text-fg-caption">—</span>
        ),
    },
    {
      key: "location",
      header: "Location",
      render: (item) => (
        <span className="inline-flex items-center gap-1.5 type-body-sm text-fg-body">
          <MapPin className="size-3.5 text-fg-caption" />
          {location(item)}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Registered",
      render: (item) => <span className="type-body-sm text-fg-caption">{formatDate(item.createdAt)}</span>,
    },
    {
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      align: "right",
      width: "64px",
      render: (item) => editButton(item),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Admin"
        title="Partner companies"
        description="Maintain the directory of verified industrial training partners offering student placements."
        actions={
          <Button onClick={openCreate}>
            <Plus /> Add company
          </Button>
        }
      />

      <DataTable
        columns={columns}
        data={items}
        keyExtractor={(item) => item._id}
        isLoading={isLoading}
        emptyIcon={<Building2 />}
        emptyTitle={debouncedSearch.trim() ? "No matching companies" : "No companies registered yet"}
        emptyDescription={
          debouncedSearch.trim()
            ? "Try a different name, website or industry."
            : "Add partner employers to assign listings and coordinate placements."
        }
        pagination={pagination}
        onPageChange={(p) => setPage(p)}
        onRowClick={(item) => setDetailCompany(item)}
        toolbar={
          <Input
            icon={<Search />}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name, website or industry..."
            aria-label="Search companies"
          />
        }
        renderMobileCard={(item) => (
          <div className="flex items-start gap-3">
            <CompanyLogo name={item.name} logo={item.logo} />
            <div className="min-w-0 flex-1">
              <p className="truncate type-body-sm-semibold text-fg-heading">{item.name}</p>
              <p className="truncate type-caption text-fg-caption">{item.industry || "Enterprise"}</p>
              <p className="mt-2 flex items-center gap-1.5 type-caption text-fg-body">
                <MapPin className="size-3.5 shrink-0 text-fg-caption" />
                <span className="truncate">{location(item)}</span>
              </p>
              <p className="mt-1 type-caption text-fg-caption">Registered {formatDate(item.createdAt)}</p>
            </div>
            {editButton(item)}
          </div>
        )}
      />

      {/* Company detail + listings */}
      <CompanyDetailModal
        company={detailCompany}
        onClose={() => setDetailCompany(null)}
        onEdit={(company) => {
          setDetailCompany(null);
          openEdit(company);
        }}
      />

      {/* Add company */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        maxWidth="lg"
        title="Register partner company"
        description="Add a company to the directory for SIWES internship placements."
        footer={
          <>
            <Button variant="outline" type="button" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="company-create-form" loading={isCreating}>
              {!isCreating && <Plus />} Save company
            </Button>
          </>
        }
      >
        <CompanyForm
          id="company-create-form"
          form={form}
          onChange={setForm}
          onSubmit={(e) => handleCreateSubmit(e, false)}
          withPlaceholders
        />
      </Modal>

      {/* Edit company */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedCompany(null);
        }}
        maxWidth="lg"
        title="Edit partner company"
        description={`Updating details for ${selectedCompany?.name}`}
        footer={
          <>
            <Button variant="outline" type="button" onClick={() => setEditModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="company-edit-form" loading={isUpdating}>
              {!isUpdating && <CheckCircle2 />} Update details
            </Button>
          </>
        }
      >
        <CompanyForm id="company-edit-form" form={form} onChange={setForm} onSubmit={handleEditSubmit} />
      </Modal>

      {/* Similar-name override */}
      <ConfirmModal
        isOpen={forceConfirmOpen}
        onClose={() => setForceConfirmOpen(false)}
        onConfirm={() => handleCreateSubmit(undefined, true)}
        title="Similar company name detected"
        description={`A company with a similar name already exists in the directory. Are you sure you want to proceed and create "${form.name}" anyway?`}
        confirmLabel="Yes, create anyway"
        variant="warning"
        isLoading={isCreating}
      />
    </div>
  );
}
