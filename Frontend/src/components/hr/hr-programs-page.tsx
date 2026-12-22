"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { HrShell } from "./hr-shell";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ModalForm } from "@/components/ui/modal-form";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";
import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    pageTitle: "Program Pembelajaran",
    subtitles: {
      all: "Kelola program pelatihan untuk setiap jabatan.",
      required: "Program pelatihan wajib untuk setiap jabatan.",
      optional: "Program pelatihan opsional untuk pengembangan karyawan.",
    },
    tabs: {
      all: "Semua Program",
      required: "Wajib",
      optional: "Opsional",
    },
    searchPlaceholder: "Nama Program",
    jobFilter: "Jabatan",
    table: {
      name: "Nama Program",
      job: "Jabatan",
      courses: "Jumlah Kursus",
      type: "Jenis",
      status: "Status",
      action: "Aksi",
    },
    types: {
      required: "Wajib",
      optional: "Opsional",
    },
    statuses: {
      active: "Aktif",
      draft: "Draf",
    },
    edit: "Ubah",
    editProgramTitle: "Ubah Program Pembelajaran",
    addProgram: "+ Tambah Program",
    programModalTitle: "Tambah Program Pembelajaran Baru",
    notice: (name: string) => `Program "${name}" belum terhubung ke backend.`,
    close: "Tutup",
  },
  en: {
    pageTitle: "Learning Programs",
    subtitles: {
      all: "Manage training programs for each job title.",
      required: "Mandatory training programs for each job title.",
      optional: "Optional training programs for employee development.",
    },
    tabs: {
      all: "All Programs",
      required: "Required",
      optional: "Optional",
    },
    searchPlaceholder: "Program name",
    jobFilter: "Job title",
    table: {
      name: "Program name",
      job: "Job title",
      courses: "Course count",
      type: "Type",
      status: "Status",
      action: "Action",
    },
    types: {
      required: "Required",
      optional: "Optional",
    },
    statuses: {
      active: "Active",
      draft: "Draft",
    },
    edit: "Edit",
    editProgramTitle: "Edit Learning Program",
    addProgram: "+ Add Program",
    programModalTitle: "Add New Training Program",
    notice: (name: string) => `Program "${name}" is not connected to backend yet.`,
    close: "Close",
  },
} as const;

type Tab = "all" | "required" | "optional";

type Program = {
  name: string;
  job: string;
  courses: number;
  type: "required" | "optional";
  status: "active" | "draft";
};

// Data per tab, persis frame masing-masing tab.
const programsByTab: Record<Tab, Program[]> = {
  all: [
    { name: "Orientasi Karyawan Baru", job: "Semua jabatan", courses: 5, type: "required", status: "active" },
    { name: "Keselamatan Kerja Dasar", job: "Staf Operasional", courses: 4, type: "required", status: "active" },
    { name: "Perlindungan Data Pribadi", job: "Analis Sistem", courses: 3, type: "required", status: "active" },
    { name: "Komunikasi Pelanggan", job: "Staf Layanan", courses: 4, type: "optional", status: "active" },
    { name: "Dasar Analisis Keuangan", job: "Analis Keuangan", courses: 3, type: "optional", status: "draft" },
  ],
  required: [
    { name: "Orientasi Karyawan Baru", job: "Semua jabatan", courses: 5, type: "required", status: "active" },
    { name: "Keselamatan Kerja Dasar", job: "Staf Operasional", courses: 4, type: "required", status: "active" },
    { name: "Perlindungan Data Pribadi", job: "Analis Sistem", courses: 3, type: "required", status: "active" },
    { name: "Kepatuhan SOP Operasional", job: "Staf Gudang", courses: 4, type: "required", status: "active" },
    { name: "Tanggap Darurat di Tempat Kerja", job: "Supervisor Operasional", courses: 3, type: "required", status: "draft" },
  ],
  optional: [
    { name: "Komunikasi Pelanggan", job: "Staf Layanan", courses: 4, type: "optional", status: "active" },
    { name: "Dasar Analisis Keuangan", job: "Analis Keuangan", courses: 3, type: "optional", status: "draft" },
    { name: "Analisis Data Dasar", job: "Semua jabatan", courses: 4, type: "optional", status: "active" },
    { name: "Manajemen Waktu", job: "Semua jabatan", courses: 3, type: "optional", status: "active" },
    { name: "Dasar Kepemimpinan Tim", job: "Supervisor Operasional", courses: 5, type: "optional", status: "draft" },
  ],
};

const jobOptions = [
  ...new Set(Object.values(programsByTab).flat().map((program) => program.job)),
];

const statusStyles: Record<string, string> = {
  active: "bg-emerald-50 text-emerald-700",
  draft: "bg-[#F3F4F6] text-[#6B7280]",
};

export default function HrProgramsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [tab, setTab] = useState<Tab>("all");
  const [search, setSearch] = useState("");
  const [jobFilter, setJobFilter] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProgram, setEditingProgram] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const rows = programsByTab[tab].filter(
    (program) =>
      (!search || program.name.toLowerCase().includes(search.toLowerCase())) &&
      (!jobFilter || program.job === jobFilter),
  );
  // Tab Semua menampilkan kolom Jenis + input cari + striping; tab Wajib/Opsional tidak.
  const showType = tab === "all";

  const tabs: { id: Tab; label: string }[] = [
    { id: "all", label: copy.tabs.all },
    { id: "required", label: copy.tabs.required },
    { id: "optional", label: copy.tabs.optional },
  ];

  return (
    <HrShell
      activePage="programs"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitles[tab]}</p>

        {/* Tab: Semua Program / Wajib / Opsional */}
        <nav aria-label={copy.pageTitle} className="border-b border-border-default">
          <div className="flex gap-6">
            {tabs.map(({ id, label }) => {
              const active = id === tab;
              return (
                <button
                  aria-current={active ? "page" : undefined}
                  className={`-mb-px border-b-2 pb-3 text-sm ${
                    active
                      ? "border-brand-navy font-semibold text-text-primary"
                      : "border-transparent text-text-secondary hover:text-text-primary"
                  }`}
                  key={id}
                  onClick={() => {
                    setTab(id);
                    setSearch("");
                  }}
                  type="button"
                >
                  {label}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Filter: Nama Program, Jabatan (tanpa label, sesuai desain) */}
        <div className="flex flex-col gap-3 sm:flex-row">
          {showType && (
            <input
              aria-label={copy.searchPlaceholder}
              className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-primary outline-none focus:border-brand-navy sm:w-72"
              onChange={(event) => setSearch(event.target.value)}
              placeholder={copy.searchPlaceholder}
              type="text"
              value={search}
            />
          )}

          <div className="relative w-full sm:w-56">
            <select
              aria-label={copy.jobFilter}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
              onChange={(event) => setJobFilter(event.target.value)}
              value={jobFilter}
            >
              <option value="">{copy.jobFilter}</option>
              {jobOptions.map((job) => (
                <option key={job} value={job}>
                  {job}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary"
            />
          </div>

          <FilterTrigger
            fields={[
              { key: "job", label: copy.jobFilter, onChange: setJobFilter, options: jobOptions, placeholder: copy.jobFilter, value: jobFilter },
            ]}
            onReset={() => setJobFilter("")}
          />

          <div className="ml-auto flex items-center gap-3">
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="h-10 rounded-sm bg-brand-navy px-5 text-sm font-semibold text-white hover:bg-brand-sidebar transition-colors"
            >
              {copy.addProgram}
            </button>
          </div>
        </div>

        {(modalOpen || editingProgram) && (
          <ModalForm
            title={editingProgram ? copy.editProgramTitle : copy.programModalTitle}
            isOpen={modalOpen || !!editingProgram}
            onClose={() => {
              setModalOpen(false);
              setEditingProgram(null);
            }}
            onSubmit={() =>
              setNotice(
                editingProgram
                  ? locale === "id"
                    ? `Program "${editingProgram}" berhasil diperbarui.`
                    : `Program "${editingProgram}" updated successfully.`
                  : locale === "id"
                  ? "Program baru berhasil disimpan."
                  : "New program saved successfully.",
              )
            }
          />
        )}

        {/* Tabel program */}
        {rows.length === 0 ? (
          <EmptyState />
        ) : (
        <div className="overflow-x-auto border-y border-border-default">
          <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
            <colgroup>
              <col className={showType ? "w-[26%]" : "w-[30%]"} />
              <col className={showType ? "w-[20%]" : "w-[24%]"} />
              <col className={showType ? "w-[13%]" : "w-[15%]"} />
              {showType && <col className="w-[13%]" />}
              <col className={showType ? "w-[14%]" : "w-[16%]"} />
              <col className={showType ? "w-[14%]" : "w-[15%]"} />
            </colgroup>
            <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-primary">
              <tr>
                <th className="p-3.5">{copy.table.name}</th>
                <th className="p-3.5">{copy.table.job}</th>
                <th className="p-3.5 text-center">{copy.table.courses}</th>
                {showType && <th className="p-3.5 text-center">{copy.table.type}</th>}
                <th className="p-3.5">{copy.table.status}</th>
                <th className="p-3.5">{copy.table.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {rows.map((program, index) => (
                <tr
                  className={`hover:bg-surface-selected/50 ${showType && index % 2 === 1 ? "bg-[#F9FAFB]" : ""}`}
                  key={program.name}
                >
                  <td className="truncate p-3.5 font-medium text-text-primary">{program.name}</td>
                  <td className="truncate p-3.5 text-text-secondary">{program.job}</td>
                  <td className="p-3.5 text-center text-text-secondary">{program.courses}</td>
                  {showType && (
                    <td className="p-3.5 text-center text-text-secondary">
                      {copy.types[program.type as keyof typeof copy.types]}
                    </td>
                  )}
                  <td className="p-3.5">
                    <span
                      className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${statusStyles[program.status]}`}
                    >
                      {copy.statuses[program.status as keyof typeof copy.statuses]}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <button
                      className="text-[#2563EB] hover:opacity-80"
                      onClick={() => setEditingProgram(program.name)}
                      type="button"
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

        {notice && <Toast message={notice} onClose={() => setNotice("")} />}
      </div>
    </HrShell>
  );
}
