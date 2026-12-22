"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { UploadModal } from "@/components/ui/upload-modal";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";
import { ChevronDown } from "lucide-react";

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
    jobFilter: "Jabatan",
    versionTable: {
      code: "Kode SOP",
      version: "Versi",
      title: "Judul",
      effectiveFrom: "Berlaku mulai",
      status: "Status",
      action: "Aksi",
    },
    table: {
      code: "Kode SOP",
      title: "Judul",
      version: "Versi",
      status: "Status",
      effective: "Berlaku",
      action: "Aksi",
    },
    statuses: {
      active: "Aktif",
      review: "Ditinjau",
      draft: "Draf",
    },
    edit: "Ubah",
    addCategory: "Tambah kategori",
    addFlow: "Tambah alur",
    view: "Lihat",
    sopFilter: "SOP",
    statusFilterLabel: "Status",
    download: "Unduh",
    remind: "Ingatkan",
    confirmationTable: {
      name: "Nama",
      code: "Kode SOP",
      version: "Versi",
      confirmation: "Konfirmasi",
      deadline: "Tenggat",
      action: "Aksi",
    },
    confirmations: {
      pending: "Belum dikonfirmasi",
      overdue: "Lewat tenggat",
    },
    approvalTable: {
      name: "Nama alur",
      stages: "Tahap",
      approver: "Penyetuju",
      appliesTo: "Berlaku untuk",
      status: "Status",
      action: "Aksi",
    },
    categoryTable: {
      name: "Nama kategori",
      count: "Jumlah SOP",
      owner: "Pemilik",
      status: "Status",
      action: "Aksi",
    },
    notice: (action: string) => `Aksi "${action}" belum terhubung ke backend.`,
    uploadDoc: "Unggah dokumen SOP",
    uploadSuccess: (name: string) => `Dokumen "${name}" berhasil diunggah.`,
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
    jobFilter: "Job title",
    versionTable: {
      code: "SOP Code",
      version: "Version",
      title: "Title",
      effectiveFrom: "Effective from",
      status: "Status",
      action: "Action",
    },
    table: {
      code: "SOP Code",
      title: "Title",
      version: "Version",
      status: "Status",
      effective: "Effective",
      action: "Action",
    },
    statuses: {
      active: "Active",
      review: "In review",
      draft: "Draft",
    },
    edit: "Edit",
    addCategory: "Add category",
    addFlow: "Add flow",
    view: "View",
    sopFilter: "SOP",
    statusFilterLabel: "Status",
    download: "Download",
    remind: "Remind",
    confirmationTable: {
      name: "Name",
      code: "SOP Code",
      version: "Version",
      confirmation: "Confirmation",
      deadline: "Deadline",
      action: "Action",
    },
    confirmations: {
      pending: "Not confirmed",
      overdue: "Past deadline",
    },
    approvalTable: {
      name: "Flow name",
      stages: "Stages",
      approver: "Approver",
      appliesTo: "Applies to",
      status: "Status",
      action: "Action",
    },
    categoryTable: {
      name: "Category name",
      count: "SOP count",
      owner: "Owner",
      status: "Status",
      action: "Action",
    },
    notice: (action: string) => `Action "${action}" is not connected to backend yet.`,
    uploadDoc: "Upload SOP document",
    uploadSuccess: (name: string) => `Document "${name}" uploaded successfully.`,
  },
} as const;

const sopData = [
  { code: "SOP-OPS-001", title: "Prosedur Penerimaan Barang", version: "2.1", status: "Aktif", effective: "01 Des 2026", category: "Operasional" },
  { code: "SOP-SDM-002", title: "Orientasi Karyawan Baru", version: "1.3", status: "Aktif", effective: "15 Nov 2026", category: "SDM" },
  { code: "SOP-K3-003", title: "Keselamatan Kerja di Gudang", version: "3.0", status: "Ditinjau", effective: "Belum berlaku", category: "K3" },
  { code: "SOP-FIN-004", title: "Pengajuan Biaya Operasional", version: "1.0", status: "Draf", effective: "Belum berlaku", category: "Keuangan" },
  { code: "SOP-IT-005", title: "Pengelolaan Akses Sistem", version: "2.0", status: "Ditinjau", effective: "Belum berlaku", category: "IT" },
];

const categoriesData = [
  { name: "Sumber Daya Manusia", count: 8, owner: "Tim SDM", status: "Aktif" },
  { name: "Keselematan Kerja", count: 6, owner: "Tim K3", status: "Aktif" },
  { name: "Keuangan", count: 5, owner: "Tim Keuangan", status: "Aktif" },
  { name: "Teknologi Informasi", count: 4, owner: "Tim TI", status: "Aktif" },
  { name: "Operasional", count: 3, owner: "Tim Operasional", status: "Aktif" },
];

const versionsData = [
  { code: "SOP-OPS-001", version: "2.1", title: "Prosedur Penerimaan Barang", effectiveFrom: "01 Des 2026", status: "Aktif", job: "Staf Gudang" },
  { code: "SOP-SDM-002", version: "1.3", title: "Orientasi Karyawan Baru", effectiveFrom: "15 Nov 2026", status: "Aktif", job: "Staf Gudang" },
  { code: "SOP-K3-003", version: "3.0", title: "Keselamatan Kerja di Gudang", effectiveFrom: "Belum berlaku", status: "Ditinjau", job: "Staf Gudang" },
  { code: "SOP-FIN-004", version: "1.0", title: "Pengajuan Biaya Operasional", effectiveFrom: "Belum berlaku", status: "Draf", job: "Staf Gudang" },
  { code: "SOP-IT-005", version: "2.0", title: "Pengelolaan Akses Sistem", effectiveFrom: "Belum berlaku", status: "Ditinjau", job: "Staf Gudang" },
];

const approvalFlowsData = [
  { name: "Persetujuan Operasional", stages: 2, approver: "Kepala Operasional", appliesTo: "Operasional", status: "Aktif" },
  { name: "Persetujuan SDM", stages: 2, approver: "Kepala SDM", appliesTo: "Sumber Daya Manusia", status: "Aktif" },
  { name: "Persetujuan K3", stages: 3, approver: "Kepala K3", appliesTo: "Keselematan Kerja", status: "Aktif" },
  { name: "Persetujuan Keuangan", stages: 2, approver: "Kepala Keuangan", appliesTo: "Keuangan", status: "Aktif" },
  { name: "Persetujuan Akses Sistem", stages: 2, approver: "Kepala TI", appliesTo: "Teknologi Informasi", status: "Draf" },
];

const confirmationsData = [
  { name: "Nadia Putri", code: "SOP-OPS-001", version: "2.1", confirmation: "Belum dikonfirmasi", deadline: "18 Des 2026" },
  { name: "Dimas Pratama", code: "SOP-OPS-001", version: "2.1", confirmation: "Belum dikonfirmasi", deadline: "18 Des 2026" },
  { name: "Ayu Lestari", code: "SOP-SDM-002", version: "1.3", confirmation: "Lewat tenggat", deadline: "05 Des 2026" },
  { name: "Bima Saputra", code: "SOP-OPS-001", version: "2.1", confirmation: "Belum dikonfirmasi", deadline: "21 Des 2026" },
  { name: "Siti Rahma", code: "SOP-SDM-002", version: "1.3", confirmation: "Lewat tenggat", deadline: "08 Des 2026" },
];

export default function SopManagementPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"library" | "categories" | "versions" | "approval" | "confirmation">("library");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [jobFilter, setJobFilter] = useState("");
  const [sopFilter, setSopFilter] = useState("");
  const [confirmStatus, setConfirmStatus] = useState("");
  const [uploadOpen, setUploadOpen] = useState(false);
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

  const filteredSops = sopData.filter(
    (sop) =>
      (!categoryFilter || sop.category === categoryFilter) &&
      (!statusFilter || sop.status === statusFilter),
  );

  const filteredConfirmations = confirmationsData.filter(
    (row) =>
      (!sopFilter || row.code === sopFilter) &&
      (!confirmStatus || row.confirmation === confirmStatus),
  );

  return (
    <SuperadminShell
      activePage="sop"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">
          {activeTab === "categories"
            ? copy.categoriesSubtitle
            : activeTab === "versions"
            ? copy.versionsSubtitle
            : activeTab === "approval"
            ? copy.approvalSubtitle
            : activeTab === "confirmation"
            ? copy.confirmationSubtitle
            : copy.subtitle}
        </p>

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
                  {isActive && (
                    <span aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-navy" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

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
                  <option value="Operasional">Operasional</option>
                  <option value="SDM">SDM</option>
                  <option value="K3">K3</option>
                  <option value="Keuangan">Keuangan</option>
                  <option value="IT">IT</option>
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
                  <option value="Aktif">Aktif</option>
                  <option value="Ditinjau">Ditinjau</option>
                  <option value="Draf">Draf</option>
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <FilterTrigger
                fields={[
                  { key: "category", label: copy.categoryFilter, onChange: setCategoryFilter, options: ["Operasional", "SDM", "K3", "Keuangan", "IT"], placeholder: copy.categoryFilter, value: categoryFilter },
                  { key: "status", label: copy.statusFilter, onChange: setStatusFilter, options: ["Aktif", "Ditinjau", "Draf"], placeholder: copy.statusFilter, value: statusFilter },
                ]}
                onReset={() => {
                  setCategoryFilter("");
                  setStatusFilter("");
                }}
              />

              <button
                type="button"
                onClick={() => setUploadOpen(true)}
                className="h-10 rounded-sm bg-brand-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-sidebar sm:ml-auto"
              >
                {copy.uploadDoc}
              </button>
            </div>

            {uploadOpen && (
              <UploadModal
                onUpload={(file) => succeed(copy.uploadSuccess(file?.name ?? "dokumen"))}
                onClose={() => setUploadOpen(false)}
              />
            )}

            {filteredSops.length === 0 ? (
              <EmptyState />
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
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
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
                  {filteredSops.map((sop) => {
                    const isAktif = sop.status === "Aktif";
                    const isDitinjau = sop.status === "Ditinjau";
                    return (
                      <tr key={sop.code} className="hover:bg-surface-selected/50">
                        <td className="p-3.5 font-medium text-text-primary">{sop.code}</td>
                        <td className="p-3.5 text-text-primary">{sop.title}</td>
                        <td className="p-3.5 text-text-secondary">{sop.version}</td>
                        <td className="p-3.5">
                          <span
                            className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                              isAktif
                                ? "bg-emerald-50 text-emerald-700"
                                : isDitinjau
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {sop.status}
                          </span>
                        </td>
                        <td className="p-3.5 text-text-secondary">{sop.effective}</td>
                        <td className="p-3.5">
                          <button
                            type="button"
                            onClick={() => warn(copy.notice(copy.edit))}
                            className="text-action-link hover:underline"
                          >
                            {copy.edit}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            )}
          </div>
        )}

        {/* Tab 2: Kategori */}
        {activeTab === "categories" && (
          <div className="space-y-4">
            <div>
              <button
                type="button"
                onClick={() => warn(copy.notice(copy.addCategory))}
                className="rounded-sm bg-brand-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors"
              >
                {copy.addCategory}
              </button>
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[850px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[28%]" />
                  <col className="w-[22%]" />
                  <col className="w-[22%]" />
                  <col className="w-[16%]" />
                  <col className="w-[12%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.categoryTable.name}</th>
                    <th className="p-3.5">{copy.categoryTable.count}</th>
                    <th className="p-3.5">{copy.categoryTable.owner}</th>
                    <th className="p-3.5">{copy.categoryTable.status}</th>
                    <th className="p-3.5">{copy.categoryTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {categoriesData.map((cat) => (
                    <tr key={cat.name} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium text-text-primary">{cat.name}</td>
                      <td className="p-3.5 text-text-secondary">{cat.count}</td>
                      <td className="p-3.5 text-text-secondary">{cat.owner}</td>
                      <td className="p-3.5">
                        <span className="inline-flex rounded-sm bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          {cat.status}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => warn(copy.notice(copy.view))}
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
          </div>
        )}

        {/* Tab 3: Versi */}
        {activeTab === "versions" && (
          <div className="space-y-4">
            <div className="relative w-full sm:w-64">
              <select
                aria-label={copy.jobFilter}
                value={jobFilter}
                onChange={(e) => setJobFilter(e.target.value)}
                className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
              >
                <option value="">{copy.jobFilter}</option>
                <option value="Staf Gudang">Staf Gudang</option>
                <option value="Supervisor">Supervisor</option>
                <option value="Manajer">Manajer</option>
              </select>
              <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
            </div>

            <FilterTrigger
              fields={[
                { key: "job", label: copy.jobFilter, onChange: setJobFilter, options: ["Staf Gudang", "Supervisor", "Manajer"], placeholder: copy.jobFilter, value: jobFilter },
              ]}
              onReset={() => setJobFilter("")}
            />

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[950px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[16%]" />
                  <col className="w-[10%]" />
                  <col className="w-[28%]" />
                  <col className="w-[18%]" />
                  <col className="w-[16%]" />
                  <col className="w-[12%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.versionTable.code}</th>
                    <th className="p-3.5">{copy.versionTable.version}</th>
                    <th className="p-3.5">{copy.versionTable.title}</th>
                    <th className="p-3.5">{copy.versionTable.effectiveFrom}</th>
                    <th className="p-3.5">{copy.versionTable.status}</th>
                    <th className="p-3.5">{copy.versionTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {versionsData.map((v) => {
                    const isAktif = v.status === "Aktif";
                    return (
                      <tr key={`${v.code}-${v.version}`} className="hover:bg-surface-selected/50">
                        <td className="p-3.5 font-medium text-text-primary">{v.code}</td>
                        <td className="p-3.5 text-text-secondary">{v.version}</td>
                        <td className="p-3.5 text-text-primary">{v.title}</td>
                        <td className="p-3.5 text-text-secondary">{v.effectiveFrom}</td>
                        <td className="p-3.5">
                          <span
                            className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                              isAktif ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {v.status}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <button
                            type="button"
                            onClick={() => warn(copy.notice(copy.view))}
                            className="text-action-link hover:underline"
                          >
                            {copy.view}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Alur Persetujuan */}
        {activeTab === "approval" && (
          <div className="space-y-4">
            <div>
              <button
                type="button"
                onClick={() => warn(copy.notice(copy.addFlow))}
                className="rounded-sm bg-brand-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors"
              >
                {copy.addFlow}
              </button>
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[24%]" />
                  <col className="w-[12%]" />
                  <col className="w-[22%]" />
                  <col className="w-[22%]" />
                  <col className="w-[12%]" />
                  <col className="w-[8%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.approvalTable.name}</th>
                    <th className="p-3.5">{copy.approvalTable.stages}</th>
                    <th className="p-3.5">{copy.approvalTable.approver}</th>
                    <th className="p-3.5">{copy.approvalTable.appliesTo}</th>
                    <th className="p-3.5">{copy.approvalTable.status}</th>
                    <th className="p-3.5">{copy.approvalTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {approvalFlowsData.map((flow) => {
                    const isAktif = flow.status === "Aktif";
                    return (
                      <tr key={flow.name} className="hover:bg-surface-selected/50">
                        <td className="p-3.5 font-medium text-text-primary">{flow.name}</td>
                        <td className="p-3.5 text-text-secondary">{flow.stages}</td>
                        <td className="p-3.5 text-text-secondary">{flow.approver}</td>
                        <td className="p-3.5 text-text-secondary">{flow.appliesTo}</td>
                        <td className="p-3.5">
                          <span
                            className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                              isAktif ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {flow.status}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <button
                            type="button"
                            onClick={() => warn(copy.notice(copy.edit))}
                            className="text-action-link hover:underline"
                          >
                            {copy.edit}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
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
                  <option value="SOP-OPS-001">SOP-OPS-001</option>
                  <option value="SOP-SDM-002">SOP-SDM-002</option>
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <div className="relative w-full sm:w-56">
                <select
                  aria-label={copy.statusFilterLabel}
                  value={confirmStatus}
                  onChange={(e) => setConfirmStatus(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.statusFilterLabel}</option>
                  <option value="Belum dikonfirmasi">Belum dikonfirmasi</option>
                  <option value="Lewat tenggat">Lewat tenggat</option>
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <FilterTrigger
                fields={[
                  { key: "sop", label: copy.sopFilter, onChange: setSopFilter, options: ["SOP-OPS-001", "SOP-SDM-002"], placeholder: copy.sopFilter, value: sopFilter },
                  { key: "status", label: copy.statusFilterLabel, onChange: setConfirmStatus, options: ["Belum dikonfirmasi", "Lewat tenggat"], placeholder: copy.statusFilterLabel, value: confirmStatus },
                ]}
                onReset={() => {
                  setSopFilter("");
                  setConfirmStatus("");
                }}
              />

              <button
                type="button"
                onClick={() => warn(copy.notice(copy.download))}
                className="h-10 rounded-sm bg-brand-navy px-6 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors sm:ml-auto"
              >
                {copy.download}
              </button>
            </div>

            {filteredConfirmations.length === 0 ? (
              <EmptyState />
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
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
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
                    <tr key={`${row.name}-${row.code}`} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium text-text-primary">{row.name}</td>
                      <td className="p-3.5 text-text-secondary">{row.code}</td>
                      <td className="p-3.5 text-text-secondary">{row.version}</td>
                      <td className="p-3.5 text-text-secondary">{row.confirmation}</td>
                      <td className="p-3.5 text-text-secondary">{row.deadline}</td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => warn(copy.notice(copy.remind))}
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

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
