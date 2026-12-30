"use client";

import { useEffect, useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { UploadModal } from "@/components/ui/upload-modal";
import { ModalForm } from "@/components/ui/modal-form";
import { DrawerDetail } from "@/components/ui/drawer-detail";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";
import { sopService, type SopItem, type SopCategoryItem } from "@/lib/sopService";
import { reportService } from "@/lib/reportService";
import { learningPathService } from "@/lib/learningPathService";
import { getApiErrorMessage, triggerBlobDownload } from "@/lib/api";
import { ChevronDown } from "lucide-react";

interface ComplianceRow {
  id: string;
  name: string;
  code: string;
  title: string;
  version: string;
  status: string;
  due: string | null;
}

interface VersionRow {
  sopId: string;
  versionId: string;
  code: string;
  title: string;
  category: string;
  version: string;
  effective: string | null;
  status: string;
}

interface CategoryRow {
  code: string;
  name: string;
  count: number;
}

const translations = {
  id: {
    pageTitle: "Manajemen SOP",
    subtitle: "Kelola pustaka SOP, kategori, versi, dan alur persetujuan.",
    categoriesSubtitle: "Kelola kategori SOP untuk pengelompokan pustaka.",
    versionsSubtitle: "Riwayat versi setiap SOP dan tanggal berlakunya.",
    approvalSubtitle: "Tahap persetujuan sebelum SOP diterbitkan.",
    confirmationSubtitle: "Status konfirmasi SOP per karyawan dan tenggatnya.",
    tabs: {
      library: "Pustaka",
      categories: "Kategori",
      versions: "Versi",
      approval: "Alur Persetujuan",
      confirmation: "Laporan Konfirmasi",
    },
    categoryFilter: "Kategori",
    statusFilter: "Status",
    table: {
      code: "Kode SOP",
      title: "Judul",
      version: "Versi",
      status: "Status",
      effective: "Berlaku",
      action: "Aksi",
    },
    categoryTable: {
      code: "Kode",
      name: "Kategori",
      owner: "Pemilik",
      count: "Jumlah SOP",
    },
    versionTable: {
      code: "Kode SOP",
      version: "Versi",
      title: "Judul",
      effectiveFrom: "Berlaku mulai",
      status: "Status",
    },
    approvalTable: {
      name: "Nama alur",
      stages: "Tahap",
      approver: "Penyetuju",
      appliesTo: "Berlaku untuk",
      status: "Status",
      action: "Aksi",
    },
    confirmationTable: {
      name: "Nama",
      code: "Kode SOP",
      version: "Versi",
      confirmation: "Konfirmasi",
      deadline: "Tenggat",
      action: "Aksi",
    },
    statuses: {
      active: "Terbit",
      draft: "Draf",
      archived: "Diarsipkan",
      pending_approval: "Ditinjau",
      approved: "Disetujui",
      published: "Terbit",
      rejected: "Ditolak",
    },
    confirmations: {
      confirmed: "Sudah dikonfirmasi",
      pending: "Belum dikonfirmasi",
      overdue: "Lewat tenggat",
    },
    edit: "Ubah",
    view: "Lihat",
    versionDetailTitle: "Detail versi SOP",
    titleLabel: "Judul (ID)",
    titleLabelEn: "Judul (EN)",
    codeLabel: "Kode SOP",
    categoryLabel: "Kategori",
    dateLabel: "Tanggal berlaku",
    mandatoryLabel: "Wajib dibaca",
    requiredField: "Lengkapi semua field wajib sebelum mengunggah.",
    pdfOnly: "Dokumen harus berformat PDF.",
    tooBig: "Ukuran dokumen maksimal 10 MB.",
    uploadFail: "Gagal mengunggah dokumen.",
    saveSuccess: "Perubahan berhasil disimpan.",
    saveFail: "Gagal menyimpan perubahan.",
    downloadSuccess: "File berhasil diunduh.",
    downloadFail: "Gagal mengunduh file.",
    addFlow: "Tambah alur",
    sopFilter: "SOP",
    download: "Unduh",
    remind: "Ingatkan",
    remindSuccess: "Pengingat berhasil dikirim ke karyawan.",
    submitApproval: "Ajukan",
    approveBtn: "Setujui",
    rejectBtn: "Tolak",
    publishBtn: "Terbitkan",
    workflowSuccess: "Status persetujuan SOP berhasil diperbarui.",
    uploadDoc: "Unggah dokumen SOP",
    uploadSuccess: (name: string) => `Dokumen "${name}" berhasil diunggah.`,
    loading: "Memuat data SOP...",
    empty: "Belum ada dokumen SOP.",
    emptyCategories: "Belum ada kategori SOP.",
    emptyVersions: "Belum ada versi SOP.",
    emptyComp: "Belum ada data konfirmasi SOP.",
    loadFail: "Gagal memuat data.",
  },
  en: {
    pageTitle: "SOP Management",
    subtitle: "Manage the SOP library, categories, versions, and approval flows.",
    categoriesSubtitle: "Manage SOP categories to group the library.",
    versionsSubtitle: "Version history of each SOP and its effective dates.",
    approvalSubtitle: "Approval stages before an SOP is published.",
    confirmationSubtitle: "SOP confirmation status per employee and their deadlines.",
    tabs: {
      library: "Library",
      categories: "Categories",
      versions: "Versions",
      approval: "Approval Flow",
      confirmation: "Confirmation Report",
    },
    categoryFilter: "Category",
    statusFilter: "Status",
    table: {
      code: "SOP Code",
      title: "Title",
      version: "Version",
      status: "Status",
      effective: "Effective",
      action: "Action",
    },
    categoryTable: {
      code: "Code",
      name: "Category",
      owner: "Owner",
      count: "SOP count",
    },
    versionTable: {
      code: "SOP Code",
      version: "Version",
      title: "Title",
      effectiveFrom: "Effective from",
      status: "Status",
    },
    approvalTable: {
      name: "Flow name",
      stages: "Stages",
      approver: "Approver",
      appliesTo: "Applies to",
      status: "Status",
      action: "Action",
    },
    confirmationTable: {
      name: "Name",
      code: "SOP Code",
      version: "Version",
      confirmation: "Confirmation",
      deadline: "Deadline",
      action: "Action",
    },
    statuses: {
      active: "Published",
      draft: "Draft",
      archived: "Archived",
      pending_approval: "In review",
      approved: "Approved",
      published: "Published",
      rejected: "Rejected",
    },
    confirmations: {
      confirmed: "Confirmed",
      pending: "Not confirmed",
      overdue: "Past deadline",
    },
    edit: "Edit",
    view: "View",
    versionDetailTitle: "SOP version detail",
    titleLabel: "Title (ID)",
    titleLabelEn: "Title (EN)",
    codeLabel: "SOP Code",
    categoryLabel: "Category",
    dateLabel: "Effective date",
    mandatoryLabel: "Mandatory read",
    requiredField: "Complete all required fields before uploading.",
    pdfOnly: "Document must be in PDF format.",
    tooBig: "Document size must not exceed 10 MB.",
    uploadFail: "Failed to upload document.",
    saveSuccess: "Changes saved successfully.",
    saveFail: "Failed to save changes.",
    downloadSuccess: "File downloaded successfully.",
    downloadFail: "Failed to download file.",
    addFlow: "Add flow",
    sopFilter: "SOP",
    download: "Download",
    remind: "Remind",
    remindSuccess: "Reminder sent to employee.",
    submitApproval: "Submit",
    approveBtn: "Approve",
    rejectBtn: "Reject",
    publishBtn: "Publish",
    workflowSuccess: "SOP approval status updated successfully.",
    uploadDoc: "Upload SOP document",
    uploadSuccess: (name: string) => `Document "${name}" uploaded successfully.`,
    loading: "Loading SOPs...",
    empty: "No SOP documents yet.",
    emptyCategories: "No SOP categories yet.",
    emptyVersions: "No SOP versions yet.",
    emptyComp: "No SOP compliance data yet.",
    loadFail: "Failed to load data.",
  },
} as const;

export default function SuperadminSopManagementPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"library" | "categories" | "versions" | "approval" | "confirmation">("library");
  const [sops, setSops] = useState<SopItem[]>([]);
  const [categories, setCategories] = useState<SopCategoryItem[]>([]);
  const [compliance, setCompliance] = useState<ComplianceRow[]>([]);
  const [versionRows, setVersionRows] = useState<VersionRow[]>([]);
  const [versionsLoaded, setVersionsLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingVersions, setLoadingVersions] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sopFilter, setSopFilter] = useState("");
  const [confirmStatus, setConfirmStatus] = useState("");
  const [categoryQuery, setCategoryQuery] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadForm, setUploadForm] = useState({
    titleId: "",
    titleEn: "",
    sopCode: "",
    categoryCode: "",
    effectiveDate: "",
    status: "draft" as "draft" | "active",
  });
  const [editing, setEditing] = useState<{
    id: string;
    titleId: string;
    titleEn: string;
    categoryCode: string;
    isMandatory: boolean;
    status: "draft" | "active" | "archived";
  } | null>(null);
  const [viewingVersion, setViewingVersion] = useState<VersionRow | null>(null);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("warning");

  const warn = (message: string) => {
    setNoticeType("warning");
    setNotice(message);
  };
  const succeed = (message: string) => {
    setNoticeType("success");
    setNotice(message);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      const [sopRes, compRes, catRes] = await Promise.all([
        sopService.getSops(),
        sopService.getComplianceList({ per_page: 50 }).catch(() => ({ data: [] })),
        sopService.getCategories().catch(() => ({ data: [] as SopCategoryItem[] })),
      ]);
      setSops(sopRes?.data ?? []);
      setCompliance(compRes?.data ?? []);
      setCategories(catRes?.data ?? []);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.loadFail));
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (file: File): Promise<boolean> => {
    const form = uploadForm;
    if (!form.titleId.trim() || !form.titleEn.trim() || !form.sopCode.trim() || !form.categoryCode || !form.effectiveDate) {
      warn(copy.requiredField);
      return false;
    }
    if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
      warn(copy.pdfOnly);
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      warn(copy.tooBig);
      return false;
    }

    const payload = new FormData();
    payload.append("file", file);
    payload.append("title_id", form.titleId.trim());
    payload.append("title_en", form.titleEn.trim());
    payload.append("sop_code", form.sopCode.trim());
    payload.append("category_code", form.categoryCode);
    payload.append("effective_date", form.effectiveDate);
    payload.append("status", form.status);
    payload.append("targets[0][target_type]", "all");

    setUploading(true);
    setUploadProgress(0);
    try {
      await sopService.createSop(payload, setUploadProgress);
      succeed(copy.uploadSuccess(file.name));
      setUploadForm({ titleId: "", titleEn: "", sopCode: "", categoryCode: "", effectiveDate: "", status: "draft" });
      void loadData();
      return true;
    } catch (err) {
      warn(getApiErrorMessage(err, copy.uploadFail));
      return false;
    } finally {
      setUploading(false);
    }
  };

  const openEdit = async (sop: SopItem) => {
    try {
      const detail = await sopService.getSopDetail(sop.id);
      setEditing({
        id: detail.data.id,
        titleId: detail.data.title_id ?? "",
        titleEn: detail.data.title_en ?? "",
        categoryCode: detail.data.category?.code ?? "",
        isMandatory: Boolean(detail.data.is_mandatory),
        status: (detail.data.status as "draft" | "active" | "archived") ?? "draft",
      });
    } catch (err) {
      warn(getApiErrorMessage(err, copy.loadFail));
    }
  };

  const handleSaveEdit = async () => {
    if (!editing) return;
    if (!editing.titleId.trim() || !editing.titleEn.trim() || !editing.categoryCode) {
      warn(copy.requiredField);
      return;
    }
    try {
      await sopService.updateSop(editing.id, {
        title_id: editing.titleId.trim(),
        title_en: editing.titleEn.trim(),
        category_code: editing.categoryCode,
        is_mandatory: editing.isMandatory,
        status: editing.status,
      });
      succeed(copy.saveSuccess);
      setEditing(null);
      void loadData();
    } catch (err) {
      warn(getApiErrorMessage(err, copy.saveFail));
    }
  };

  const handleDownloadReport = async () => {
    try {
      const blob = await reportService.exportReport("sop-acknowledgement", { format: "csv" });
      triggerBlobDownload(blob, `laporan-konfirmasi-sop-${new Date().toISOString().slice(0, 10)}.csv`);
      succeed(copy.downloadSuccess);
    } catch (err) {
      warn(getApiErrorMessage(err, copy.downloadFail));
    }
  };

  const handleDownloadVersion = async () => {
    if (!viewingVersion?.versionId) return;
    try {
      const res = await sopService.downloadVersion(viewingVersion.sopId, viewingVersion.versionId);
      window.open(res.data.url, "_blank", "noopener,noreferrer");
      succeed(copy.downloadSuccess);
    } catch (err) {
      warn(getApiErrorMessage(err, copy.downloadFail));
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  useEffect(() => {
    if ((activeTab !== "versions" && activeTab !== "approval") || versionsLoaded || sops.length === 0) return;
    let cancelled = false;
    setLoadingVersions(true);
    Promise.all(sops.map((sop) => sopService.getSopDetail(sop.id).catch(() => null)))
      .then((details) => {
        if (cancelled) return;
        const rows: VersionRow[] = [];
        details.forEach((detail, index) => {
          const sop = sops[index];
          const versions = (detail?.data?.versions ?? []) as Array<{
            id: string;
            version_number: string;
            status: string;
            effective_date?: string | null;
          }>;
          versions.forEach((version) => {
            rows.push({
              sopId: sop.id,
              versionId: version.id,
              code: sop.sop_code,
              title: sop.title,
              category: sop.category?.name ?? "",
              version: version.version_number,
              effective: version.effective_date ?? null,
              status: version.status,
            });
          });
        });
        setVersionRows(rows);
        setVersionsLoaded(true);
      })
      .finally(() => {
        if (!cancelled) setLoadingVersions(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, versionsLoaded, sops]);

  const statusLabel = (raw: string) => (copy.statuses as Record<string, string>)[raw] ?? raw;
  const confirmLabel = (raw: string) => (copy.confirmations as Record<string, string>)[raw] ?? raw;
  const statusClass = (raw: string) =>
    raw === "active" || raw === "pending_approval" || raw === "approved" || raw === "published"
      ? "bg-emerald-50 text-emerald-700"
      : raw === "rejected" || raw === "overdue"
        ? "bg-red-50 text-red-600"
        : "bg-gray-100 text-gray-700";
  const confirmClass = (raw: string) =>
    raw === "confirmed" ? "bg-emerald-50 text-emerald-700" : raw === "overdue" ? "bg-red-50 text-red-600" : "bg-gray-100 text-gray-700";

  const categoryOptions = categories.map((category) => category.name);
  const statusOptions = (["active", "draft", "archived"] as const).map((value) => ({ value, label: statusLabel(value) }));
  const sopCodeOptions = Array.from(new Set(compliance.map((row) => row.code)));
  const confirmStatusOptions = Array.from(new Set(compliance.map((row) => row.status)));

  const filteredSops = sops.filter(
    (sop) => (!categoryFilter || sop.category?.name === categoryFilter) && (!statusFilter || sop.status === statusFilter),
  );

  const categoryRows: CategoryRow[] = categories
    .map((category) => ({ code: category.code, name: category.name, count: category.sops_count }))
    .filter(
      (row) =>
        !categoryQuery ||
        row.name.toLowerCase().includes(categoryQuery.toLowerCase()) ||
        row.code.toLowerCase().includes(categoryQuery.toLowerCase()),
    )
    .sort((a, b) => a.code.localeCompare(b.code));

  const filteredVersions = versionRows.filter(
    (row) => (!categoryFilter || row.category === categoryFilter) && (!statusFilter || row.status === statusFilter),
  );

  const filteredConfirmations = compliance.filter(
    (row) => (!sopFilter || row.code === sopFilter) && (!confirmStatus || row.status === confirmStatus),
  );

  const subtitle =
    activeTab === "categories"
      ? copy.categoriesSubtitle
      : activeTab === "versions"
        ? copy.versionsSubtitle
        : activeTab === "approval"
          ? copy.approvalSubtitle
          : activeTab === "confirmation"
            ? copy.confirmationSubtitle
            : copy.subtitle;

  return (
    <SuperadminShell activePage="sop" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">{subtitle}</p>

        {/* Tabs */}
        <div className="border-b border-border-default">
          <nav aria-label="Tabs" className="flex gap-8">
            {(["library", "categories", "versions", "approval", "confirmation"] as const).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setNotice("");
                  }}
                  className={`relative pb-3 text-sm font-medium transition-colors ${
                    isActive ? "text-text-primary" : "text-text-secondary hover:text-text-primary"
                  }`}
                  type="button"
                >
                  {copy.tabs[tab]}
                  {isActive && <span aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-navy" />}
                </button>
              );
            })}
          </nav>
        </div>

        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : (
          <>
            {/* Tab 1: Pustaka */}
            {activeTab === "library" && (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative w-full sm:w-64">
                    <select
                      aria-label={copy.categoryFilter}
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                    >
                      <option value="">{copy.categoryFilter}</option>
                      {categoryOptions.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
                  </div>

                  <div className="relative w-full sm:w-64">
                    <select
                      aria-label={copy.statusFilter}
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                    >
                      <option value="">{copy.statusFilter}</option>
                      {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
                  </div>

                  <FilterTrigger
                    fields={[
                      {
                        key: "category",
                        label: copy.categoryFilter,
                        onChange: setCategoryFilter,
                        options: categoryOptions,
                        placeholder: copy.categoryFilter,
                        value: categoryFilter,
                      },
                      {
                        key: "status",
                        label: copy.statusFilter,
                        onChange: setStatusFilter,
                        options: statusOptions,
                        placeholder: copy.statusFilter,
                        value: statusFilter,
                      },
                    ]}
                    onReset={() => {
                      setCategoryFilter("");
                      setStatusFilter("");
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => {
                      setUploadProgress(0);
                      setUploadOpen(true);
                    }}
                    className="h-10 rounded-sm bg-brand-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-sidebar sm:ml-auto"
                  >
                    {copy.uploadDoc}
                  </button>
                </div>

                {uploadOpen && (
                  <UploadModal
                    onSubmit={handleUpload}
                    onClose={() => setUploadOpen(false)}
                    uploading={uploading}
                    progress={uploadProgress}
                  >
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.titleLabel}</label>
                        <input
                          type="text"
                          value={uploadForm.titleId}
                          onChange={(e) => setUploadForm({ ...uploadForm, titleId: e.target.value })}
                          className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.titleLabelEn}</label>
                        <input
                          type="text"
                          value={uploadForm.titleEn}
                          onChange={(e) => setUploadForm({ ...uploadForm, titleEn: e.target.value })}
                          className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.codeLabel}</label>
                        <input
                          type="text"
                          placeholder="SOP-IT-001"
                          value={uploadForm.sopCode}
                          onChange={(e) => setUploadForm({ ...uploadForm, sopCode: e.target.value })}
                          className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.categoryLabel}</label>
                        <select
                          value={uploadForm.categoryCode}
                          onChange={(e) => setUploadForm({ ...uploadForm, categoryCode: e.target.value })}
                          className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm outline-none focus:border-brand-navy"
                        >
                          <option value="">{copy.categoryLabel}</option>
                          {categories.map((category) => (
                            <option key={category.code} value={category.code}>
                              {category.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.dateLabel}</label>
                        <input
                          type="date"
                          value={uploadForm.effectiveDate}
                          onChange={(e) => setUploadForm({ ...uploadForm, effectiveDate: e.target.value })}
                          className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.table.status}</label>
                        <select
                          value={uploadForm.status}
                          onChange={(e) => setUploadForm({ ...uploadForm, status: e.target.value as "draft" | "active" })}
                          className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm outline-none focus:border-brand-navy"
                        >
                          <option value="draft">{copy.statuses.draft}</option>
                          <option value="active">{copy.statuses.active}</option>
                        </select>
                      </div>
                    </div>
                  </UploadModal>
                )}

                {filteredSops.length === 0 ? (
                  <EmptyState message={sops.length === 0 ? copy.empty : undefined} />
                ) : (
                  <div className="overflow-x-auto border-y border-border-default">
                    <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                      <colgroup>
                        <col className="w-[16%]" />
                        <col className="w-[30%]" />
                        <col className="w-[12%]" />
                        <col className="w-[14%]" />
                        <col className="w-[18%]" />
                        <col className="w-[10%]" />
                      </colgroup>
                      <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                        <tr>
                          <th className="p-3.5">{copy.table.code}</th>
                          <th className="p-3.5">{copy.table.title}</th>
                          <th className="p-3.5">{copy.table.version}</th>
                          <th className="p-3.5">{copy.table.status}</th>
                          <th className="p-3.5">{copy.table.effective}</th>
                          <th className="p-3.5">{copy.table.action}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-default">
                        {filteredSops.map((sop) => (
                          <tr key={sop.id} className="hover:bg-surface-selected/50">
                            <td className="p-3.5 font-medium text-text-primary">{sop.sop_code}</td>
                            <td className="p-3.5 text-text-primary">{sop.title}</td>
                            <td className="p-3.5 text-text-secondary">{sop.current_version?.version_number ?? "—"}</td>
                            <td className="p-3.5">
                              <span className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${statusClass(sop.status)}`}>
                                {statusLabel(sop.status)}
                              </span>
                            </td>
                            <td className="p-3.5 text-text-secondary">{sop.current_version?.effective_date ?? "—"}</td>
                            <td className="p-3.5">
                              <button
                                type="button"
                                onClick={() => void openEdit(sop)}
                                className="text-action-link hover:underline"
                              >
                                {copy.edit}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Tab 2: Kategori */}
            {activeTab === "categories" && (
              <div className="space-y-4">
                <div className="relative w-full sm:w-64">
                  <input
                    aria-label={copy.categoryFilter}
                    type="text"
                    value={categoryQuery}
                    onChange={(e) => setCategoryQuery(e.target.value)}
                    placeholder={copy.categoryFilter}
                    className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy"
                  />
                </div>

                {categoryRows.length === 0 ? (
                  <EmptyState message={categories.length === 0 ? copy.emptyCategories : undefined} />
                ) : (
                  <div className="overflow-x-auto border-y border-border-default">
                    <table className="w-full min-w-[850px] table-fixed border-collapse text-left text-sm">
                      <colgroup>
                        <col className="w-[20%]" />
                        <col className="w-[35%]" />
                        <col className="w-[30%]" />
                        <col className="w-[15%]" />
                      </colgroup>
                      <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                        <tr>
                          <th className="p-3.5">{copy.categoryTable.code}</th>
                          <th className="p-3.5">{copy.categoryTable.name}</th>
                          <th className="p-3.5">{copy.categoryTable.owner}</th>
                          <th className="p-3.5">{copy.categoryTable.count}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-default">
                        {categoryRows.map((row) => (
                          <tr key={row.name} className="hover:bg-surface-selected/50">
                            <td className="p-3.5 font-medium text-text-primary">{row.code}</td>
                            <td className="p-3.5 text-text-primary">{row.name}</td>
                            <td className="p-3.5 text-text-secondary">—</td>
                            <td className="p-3.5 text-text-secondary">{row.count}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Tab 3: Versi */}
            {activeTab === "versions" && (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative w-full sm:w-64">
                    <select
                      aria-label={copy.categoryFilter}
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                    >
                      <option value="">{copy.categoryFilter}</option>
                      {categoryOptions.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
                  </div>

                  <div className="relative w-full sm:w-64">
                    <select
                      aria-label={copy.statusFilter}
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                    >
                      <option value="">{copy.statusFilter}</option>
                      {statusOptions.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
                  </div>

                  <FilterTrigger
                    fields={[
                      {
                        key: "category",
                        label: copy.categoryFilter,
                        onChange: setCategoryFilter,
                        options: categoryOptions,
                        placeholder: copy.categoryFilter,
                        value: categoryFilter,
                      },
                      {
                        key: "status",
                        label: copy.statusFilter,
                        onChange: setStatusFilter,
                        options: statusOptions,
                        placeholder: copy.statusFilter,
                        value: statusFilter,
                      },
                    ]}
                    onReset={() => {
                      setCategoryFilter("");
                      setStatusFilter("");
                    }}
                  />
                </div>

                {loadingVersions ? (
                  <p className="text-sm text-text-secondary">{copy.loading}</p>
                ) : filteredVersions.length === 0 ? (
                  <EmptyState message={versionRows.length === 0 ? copy.emptyVersions : undefined} />
                ) : (
                  <div className="overflow-x-auto border-y border-border-default">
                    <table className="w-full min-w-[950px] table-fixed border-collapse text-left text-sm">
                      <colgroup>
                        <col className="w-[16%]" />
                        <col className="w-[8%]" />
                        <col className="w-[28%]" />
                        <col className="w-[18%]" />
                        <col className="w-[16%]" />
                        <col className="w-[14%]" />
                      </colgroup>
                      <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                        <tr>
                          <th className="p-3.5">{copy.versionTable.code}</th>
                          <th className="p-3.5">{copy.versionTable.version}</th>
                          <th className="p-3.5">{copy.versionTable.title}</th>
                          <th className="p-3.5">{copy.versionTable.effectiveFrom}</th>
                          <th className="p-3.5">{copy.versionTable.status}</th>
                          <th className="p-3.5">{copy.table.action}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-default">
                        {filteredVersions.map((row) => (
                          <tr key={`${row.sopId}-${row.version}`} className="hover:bg-surface-selected/50">
                            <td className="p-3.5 font-medium text-text-primary">{row.code}</td>
                            <td className="p-3.5 text-text-secondary">{row.version}</td>
                            <td className="p-3.5 text-text-primary">{row.title}</td>
                            <td className="p-3.5 text-text-secondary">{row.effective ?? "—"}</td>
                            <td className="p-3.5">
                              <span className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${statusClass(row.status)}`}>
                                {statusLabel(row.status)}
                              </span>
                            </td>
                            <td className="p-3.5">
                              <button
                                type="button"
                                onClick={() => setViewingVersion(row)}
                                className="text-action-link hover:underline"
                              >
                                {copy.view}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Tab 4: Alur Persetujuan */}
            {activeTab === "approval" && (
              <div className="space-y-4">
                {loadingVersions ? (
                  <p className="text-sm text-text-secondary">{copy.loading}</p>
                ) : versionRows.length === 0 ? (
                  <EmptyState message={copy.emptyVersions} />
                ) : (
                  <div className="overflow-x-auto border-y border-border-default">
                    <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                      <colgroup>
                        <col className="w-[15%]" />
                        <col className="w-[28%]" />
                        <col className="w-[10%]" />
                        <col className="w-[15%]" />
                        <col className="w-[32%]" />
                      </colgroup>
                      <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                        <tr>
                          <th className="p-3.5">{copy.versionTable.code}</th>
                          <th className="p-3.5">{copy.versionTable.title}</th>
                          <th className="p-3.5">{copy.versionTable.version}</th>
                          <th className="p-3.5">{copy.versionTable.status}</th>
                          <th className="p-3.5">{copy.approvalTable.action}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-default">
                        {versionRows.map((row) => (
                          <tr key={`${row.sopId}-${row.versionId}`} className="hover:bg-surface-selected/50">
                            <td className="p-3.5 font-medium text-text-primary">{row.code}</td>
                            <td className="p-3.5 text-text-primary">{row.title}</td>
                            <td className="p-3.5 text-text-secondary">{row.version}</td>
                            <td className="p-3.5">
                              <span className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${statusClass(row.status)}`}>
                                {statusLabel(row.status)}
                              </span>
                            </td>
                            <td className="p-3.5 space-x-3">
                              {row.status === "draft" && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await sopService.submitVersion(row.sopId, row.versionId);
                                      succeed(copy.workflowSuccess);
                                      setVersionsLoaded(false);
                                      void loadData();
                                    } catch (err) {
                                      warn(getApiErrorMessage(err, copy.saveFail));
                                    }
                                  }}
                                  className="text-action-link hover:underline"
                                >
                                  {copy.submitApproval}
                                </button>
                              )}
                              {row.status === "pending_approval" && (
                                <>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      try {
                                        await sopService.approveVersion(row.sopId, row.versionId, "approved");
                                        succeed(copy.workflowSuccess);
                                        setVersionsLoaded(false);
                                        void loadData();
                                      } catch (err) {
                                        warn(getApiErrorMessage(err, copy.saveFail));
                                      }
                                    }}
                                    className="text-emerald-700 hover:underline"
                                  >
                                    {copy.approveBtn}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      try {
                                        await sopService.approveVersion(row.sopId, row.versionId, "rejected");
                                        succeed(copy.workflowSuccess);
                                        setVersionsLoaded(false);
                                        void loadData();
                                      } catch (err) {
                                        warn(getApiErrorMessage(err, copy.saveFail));
                                      }
                                    }}
                                    className="text-red-600 hover:underline"
                                  >
                                    {copy.rejectBtn}
                                  </button>
                                </>
                              )}
                              {(row.status === "approved" || row.status === "draft") && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    try {
                                      await sopService.publishVersion(row.sopId, row.versionId);
                                      succeed(copy.workflowSuccess);
                                      setVersionsLoaded(false);
                                      void loadData();
                                    } catch (err) {
                                      warn(getApiErrorMessage(err, copy.saveFail));
                                    }
                                  }}
                                  className="text-brand-navy font-medium hover:underline"
                                >
                                  {copy.publishBtn}
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* Tab 5: Laporan Konfirmasi */}
            {activeTab === "confirmation" && (
              <div className="space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative w-full sm:w-56">
                    <select
                      aria-label={copy.sopFilter}
                      value={sopFilter}
                      onChange={(e) => setSopFilter(e.target.value)}
                      className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                    >
                      <option value="">{copy.sopFilter}</option>
                      {sopCodeOptions.map((code) => (
                        <option key={code} value={code}>
                          {code}
                        </option>
                      ))}
                    </select>
                    <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
                  </div>

                  <div className="relative w-full sm:w-56">
                    <select
                      aria-label={copy.statusFilter}
                      value={confirmStatus}
                      onChange={(e) => setConfirmStatus(e.target.value)}
                      className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                    >
                      <option value="">{copy.statusFilter}</option>
                      {confirmStatusOptions.map((status) => (
                        <option key={status} value={status}>
                          {confirmLabel(status)}
                        </option>
                      ))}
                    </select>
                    <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
                  </div>

                  <FilterTrigger
                    fields={[
                      {
                        key: "sop",
                        label: copy.sopFilter,
                        onChange: setSopFilter,
                        options: sopCodeOptions,
                        placeholder: copy.sopFilter,
                        value: sopFilter,
                      },
                      {
                        key: "status",
                        label: copy.statusFilter,
                        onChange: setConfirmStatus,
                        options: confirmStatusOptions.map((status) => ({ value: status, label: confirmLabel(status) })),
                        placeholder: copy.statusFilter,
                        value: confirmStatus,
                      },
                    ]}
                    onReset={() => {
                      setSopFilter("");
                      setConfirmStatus("");
                    }}
                  />

                  <button
                    type="button"
                    onClick={() => void handleDownloadReport()}
                    className="h-10 rounded-sm bg-brand-navy px-6 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors sm:ml-auto"
                  >
                    {copy.download}
                  </button>
                </div>

                {filteredConfirmations.length === 0 ? (
                  <EmptyState message={compliance.length === 0 ? copy.emptyComp : undefined} />
                ) : (
                  <div className="overflow-x-auto border-y border-border-default">
                    <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                      <colgroup>
                        <col className="w-[22%]" />
                        <col className="w-[18%]" />
                        <col className="w-[12%]" />
                        <col className="w-[22%]" />
                        <col className="w-[16%]" />
                        <col className="w-[10%]" />
                      </colgroup>
                      <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                        <tr>
                          <th className="p-3.5">{copy.confirmationTable.name}</th>
                          <th className="p-3.5">{copy.confirmationTable.code}</th>
                          <th className="p-3.5">{copy.confirmationTable.version}</th>
                          <th className="p-3.5">{copy.confirmationTable.confirmation}</th>
                          <th className="p-3.5">{copy.confirmationTable.deadline}</th>
                          <th className="p-3.5">{copy.confirmationTable.action}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border-default">
                        {filteredConfirmations.map((row) => (
                          <tr key={row.id} className="hover:bg-surface-selected/50">
                            <td className="p-3.5 font-medium text-text-primary">{row.name}</td>
                            <td className="p-3.5 text-text-secondary">{row.code}</td>
                            <td className="p-3.5 text-text-secondary">{row.version}</td>
                            <td className="p-3.5">
                              <span className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${confirmClass(row.status)}`}>
                                {confirmLabel(row.status)}
                              </span>
                            </td>
                            <td className="p-3.5 text-text-secondary">{row.due ?? "—"}</td>
                            <td className="p-3.5">
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await learningPathService.remindAssignment(row.id);
                                    succeed(copy.remindSuccess);
                                  } catch (err) {
                                    warn(getApiErrorMessage(err, copy.saveFail));
                                  }
                                }}
                                className="text-action-link hover:underline"
                              >
                                {copy.remind}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* Form edit SOP */}
        {editing && (
          <ModalForm
            title={copy.edit}
            isOpen={editing !== null}
            onClose={() => setEditing(null)}
            onSubmit={() => void handleSaveEdit()}
          >
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.titleLabel}</label>
                  <input
                    type="text"
                    value={editing.titleId}
                    onChange={(e) => setEditing({ ...editing, titleId: e.target.value })}
                    className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.titleLabelEn}</label>
                  <input
                    type="text"
                    value={editing.titleEn}
                    onChange={(e) => setEditing({ ...editing, titleEn: e.target.value })}
                    className="h-10 w-full rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.categoryLabel}</label>
                  <select
                    value={editing.categoryCode}
                    onChange={(e) => setEditing({ ...editing, categoryCode: e.target.value })}
                    className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm outline-none focus:border-brand-navy"
                  >
                    <option value="">{copy.categoryLabel}</option>
                    {categories.map((category) => (
                      <option key={category.code} value={category.code}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-text-secondary mb-1">{copy.table.status}</label>
                  <select
                    value={editing.status}
                    onChange={(e) => setEditing({ ...editing, status: e.target.value as "draft" | "active" | "archived" })}
                    className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm outline-none focus:border-brand-navy"
                  >
                    <option value="draft">{copy.statuses.draft}</option>
                    <option value="active">{copy.statuses.active}</option>
                    <option value="archived">{copy.statuses.archived}</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 pb-2 sm:col-span-2">
                  <input
                    type="checkbox"
                    id="sop-mandatory"
                    checked={editing.isMandatory}
                    onChange={(e) => setEditing({ ...editing, isMandatory: e.target.checked })}
                    className="size-4 rounded border-border-default"
                  />
                  <label htmlFor="sop-mandatory" className="text-sm text-text-primary">
                    {copy.mandatoryLabel}
                  </label>
                </div>
              </div>
            </div>
          </ModalForm>
        )}

        {/* Detail versi SOP */}
        {viewingVersion && (
          <DrawerDetail
            title={copy.versionDetailTitle}
            isOpen={viewingVersion !== null}
            onClose={() => setViewingVersion(null)}
            fields={[
              { label: copy.table.code, value: viewingVersion.code },
              { label: copy.table.title, value: viewingVersion.title },
              { label: copy.table.version, value: viewingVersion.version },
              { label: copy.versionTable.effectiveFrom, value: viewingVersion.effective ?? "—" },
              { label: copy.table.status, value: statusLabel(viewingVersion.status) },
            ]}
            actionLabel={copy.download}
            onAction={() => void handleDownloadVersion()}
          />
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
