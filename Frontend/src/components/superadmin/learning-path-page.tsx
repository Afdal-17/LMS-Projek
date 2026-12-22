"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ChevronDown } from "lucide-react";
import { Toast } from "@/components/ui/toast";

const translations = {
  id: {
    pageTitle: "Jalur Belajar",
    subtitle: "Atur jalur belajar, jenis wajib atau opsional, dan aturan penugasan.",
    mandatorySubtitle: "Jalur belajar wajib per jabatan.",
    optionalSubtitle: "Jalur belajar opsional untuk pengembangan.",
    rulesSubtitle: "Aturan otomatis penugasan jalur belajar ke karyawan.",
    jobLabel: "Jabatan",
    tabs: {
      all: "Semua Jalur",
      mandatory: "Wajib",
      optional: "Opsional",
      rules: "Aturan Penugasan",
    },
    jobFilter: "Jabatan",
    mandatoryTable: {
      name: "Nama jalur",
      job: "Jabatan",
      stages: "Jumlah tahap",
      deadline: "Tenggat",
      status: "Status",
      action: "Aksi",
    },
    optionalTable: {
      name: "Nama jalur",
      job: "Jabatan",
      stages: "Jumlah tahap",
      status: "Status",
      action: "Aksi",
    },
    addRule: "Tambah aturan",
    rulesTable: {
      rule: "Aturan",
      condition: "Kondisi",
      path: "Jalur yang ditugaskan",
      appliesTo: "Berlaku untuk",
      status: "Status",
      action: "Aksi",
    },
    table: {
      name: "Nama jalur",
      job: "Jabatan",
      stages: "Jumlah tahap",
      type: "Jenis",
      status: "Status",
      action: "Aksi",
    },
    types: {
      mandatory: "Wajib",
      optional: "Opsional",
    },
    statuses: {
      active: "Aktif",
      draft: "Draf",
    },
    edit: "Ubah",
    notice: (action: string) => `Aksi "${action}" belum terhubung ke backend.`,
  },
  en: {
    pageTitle: "Learning Paths",
    subtitle: "Configure learning paths, mandatory or optional types, and assignment rules.",
    mandatorySubtitle: "Mandatory learning paths per job title.",
    optionalSubtitle: "Optional learning paths for development.",
    rulesSubtitle: "Automatic rules for assigning learning paths to employees.",
    jobLabel: "Job title",
    tabs: {
      all: "All Paths",
      mandatory: "Mandatory",
      optional: "Optional",
      rules: "Assignment Rules",
    },
    jobFilter: "Job title",
    mandatoryTable: {
      name: "Path name",
      job: "Job title",
      stages: "Stage count",
      deadline: "Deadline",
      status: "Status",
      action: "Action",
    },
    optionalTable: {
      name: "Path name",
      job: "Job title",
      stages: "Stage count",
      status: "Status",
      action: "Action",
    },
    addRule: "Add rule",
    rulesTable: {
      rule: "Rule",
      condition: "Condition",
      path: "Assigned path",
      appliesTo: "Applies to",
      status: "Status",
      action: "Action",
    },
    table: {
      name: "Path name",
      job: "Job title",
      stages: "Stage count",
      type: "Type",
      status: "Status",
      action: "Action",
    },
    types: {
      mandatory: "Mandatory",
      optional: "Optional",
    },
    statuses: {
      active: "Active",
      draft: "Draft",
    },
    edit: "Edit",
    notice: (action: string) => `Action "${action}" is not connected to backend yet.`,
  },
} as const;

const pathsData = [
  { name: "Orientasi Karyawan Baru", job: "Semua jabatan", stages: 5, type: "Wajib", status: "Aktif" },
  { name: "Pengembangan Kepemimpinan", job: "Manajer", stages: 6, type: "Opsional", status: "Aktif" },
  { name: "Keselamatan Operasional", job: "Staf Operasional", stages: 4, type: "Wajib", status: "Aktif" },
  { name: "Pelayanan Pelanggan", job: "Staf Layanan", stages: 3, type: "Wajib", status: "Draf" },
  { name: "Pengembangan Kompetensi Digital", job: "Staf Administrasi", stages: 4, type: "Opsional", status: "Aktif" },
];

const mandatoryPathsData = [
  { name: "Keselamatan Operasional", job: "Staf Operasional", stages: 4, deadline: "14 hari sejak penugasan", status: "Aktif" },
  { name: "Pengawasan Keselamatan", job: "Penyelia Operasional", stages: 3, deadline: "21 hari sejak penugasan", status: "Aktif" },
  { name: "Standar Layanan Pelanggan", job: "Staf Layanan Pelanggan", stages: 5, deadline: "30 hari sejak penugasan", status: "Aktif" },
  { name: "Perlindungan Data Karyawan", job: "Analis Teknologi Informasi", stages: 3, deadline: "14 hari sejak penugasan", status: "Aktif" },
  { name: "Kepatuhan Ketenagakerjaan", job: "Manajer SDM", stages: 4, deadline: "30 hari sejak penugasan", status: "Draf" },
];

const optionalPathsData = [
  { name: "Pengelolaan Persediaan", job: "Staf Operasional", stages: 3, status: "Aktif" },
  { name: "Pengembangan Kepemimpinan", job: "Penyelia Operasional", stages: 5, status: "Aktif" },
  { name: "Komunikasi dengan Pelanggan", job: "Staf Layanan Pelanggan", stages: 3, status: "Aktif" },
  { name: "Analisis Data Dasar", job: "Analis Teknologi Informasi", stages: 4, status: "Aktif" },
  { name: "Pendampingan Tim", job: "Manajer SDM", stages: 3, status: "Draf" },
];

const rulesData = [
  { rule: "Orientasi staf baru", conditions: ["Jabatan = Staf baru", "Departemen = Semua"], path: "Orientasi Karyawan Baru", appliesTo: "8 karyawan", status: "Aktif" },
  { rule: "Pengembangan manajer", conditions: ["Jabatan = Manajer", "Departemen = Semua"], path: "Pengembangan Kepemimpinan", appliesTo: "12 karyawan", status: "Aktif" },
  { rule: "Keselamatan staf", conditions: ["Jabatan = Staf Operasional", "Departemen = Operasional"], path: "Keselamatan Operasional", appliesTo: "28 karyawan", status: "Aktif" },
  { rule: "Pembekalan layanan", conditions: ["Jabatan = Staf Layanan", "Departemen = Layanan"], path: "Pelayanan Pelanggan", appliesTo: "16 karyawan", status: "Draf" },
  { rule: "Kompetensi digital", conditions: ["Jabatan = Staf Administrasi", "Departemen = Administrasi"], path: "Pengembangan Kompetensi Digital", appliesTo: "10 karyawan", status: "Aktif" },
];

export default function SuperadminLearningPathPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"all" | "mandatory" | "optional" | "rules">("all");
  const [jobFilter, setJobFilter] = useState("");
  const [notice, setNotice] = useState("");

  const filteredPaths = pathsData.filter((path) => {
    const matchesJob = !jobFilter || path.job === jobFilter;
    const matchesTab =
      activeTab === "all" ||
      (activeTab === "mandatory" && path.type === "Wajib") ||
      (activeTab === "optional" && path.type === "Opsional");
    return matchesJob && matchesTab;
  });

  const filteredMandatory = mandatoryPathsData.filter(
    (path) => !jobFilter || path.job === jobFilter,
  );

  const filteredOptional = optionalPathsData.filter(
    (path) => !jobFilter || path.job === jobFilter,
  );

  const jobOptions =
    activeTab === "mandatory"
      ? [...new Set(mandatoryPathsData.map((p) => p.job))]
      : activeTab === "optional"
      ? [...new Set(optionalPathsData.map((p) => p.job))]
      : [...new Set(pathsData.map((p) => p.job))];

  return (
    <SuperadminShell
      activePage="learning-path"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">
          {activeTab === "mandatory"
            ? copy.mandatorySubtitle
            : activeTab === "optional"
            ? copy.optionalSubtitle
            : activeTab === "rules"
            ? copy.rulesSubtitle
            : copy.subtitle}
        </p>

        {/* Tabs */}
        <div className="border-b border-border-default">
          <nav aria-label="Tabs" className="flex gap-8">
            {(["all", "mandatory", "optional", "rules"] as const).map((tab) => {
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

        {/* Tab: Semua Jalur / Wajib / Opsional */}
        {activeTab !== "rules" && (
          <div className="space-y-4">
            <div>
              <label
                className="mb-1.5 block text-xs font-medium text-text-secondary"
                htmlFor="job-filter"
              >
                {copy.jobLabel}
              </label>
              <div className="relative w-full sm:w-64">
                <select
                  aria-label={copy.jobFilter}
                  id="job-filter"
                  value={jobFilter}
                  onChange={(e) => setJobFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.jobFilter}</option>
                  {jobOptions.map((job) => (
                    <option key={job} value={job}>
                      {job}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>
            </div>

            <FilterTrigger
              fields={[
                { key: "job", label: copy.jobFilter, onChange: setJobFilter, options: jobOptions, placeholder: copy.jobFilter, value: jobFilter },
              ]}
              onReset={() => setJobFilter("")}
            />

            <div className="overflow-x-auto border-y border-border-default">
              {/* Tabel khusus tab Wajib (kolom Tenggat, tanpa Jenis) */}              {activeTab === "mandatory" ? (
                <table className="w-full min-w-[950px] table-fixed border-collapse text-left text-sm">
                  <colgroup>
                    <col className="w-[27%]" />
                    <col className="w-[23%]" />
                    <col className="w-[14%]" />
                    <col className="w-[24%]" />
                    <col className="w-[12%]" />
                    <col className="w-[10%]" />
                  </colgroup>
                  <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                    <tr>
                      <th className="p-3.5">{copy.mandatoryTable.name}</th>
                      <th className="p-3.5">{copy.mandatoryTable.job}</th>
                      <th className="p-3.5">{copy.mandatoryTable.stages}</th>
                      <th className="p-3.5">{copy.mandatoryTable.deadline}</th>
                      <th className="p-3.5">{copy.mandatoryTable.status}</th>
                      <th className="p-3.5">{copy.mandatoryTable.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {filteredMandatory.map((path) => (
                      <tr key={path.name} className="hover:bg-surface-selected/50">
                        <td className="p-3.5 font-semibold text-text-primary">{path.name}</td>
                        <td className="p-3.5 text-text-secondary">{path.job}</td>
                        <td className="p-3.5 text-text-secondary">{path.stages}</td>
                        <td className="p-3.5 text-text-secondary">{path.deadline}</td>
                        <td className="p-3.5">
                          <span
                            className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                              path.status === "Aktif"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {path.status}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <button
                            type="button"
                            onClick={() => setNotice(copy.notice(copy.edit))}
                            className="text-action-link hover:underline"
                          >
                            {copy.edit}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : activeTab === "optional" ? (
                <table className="w-full min-w-[850px] table-fixed border-collapse text-left text-sm">
                  <colgroup>
                    <col className="w-[34%]" />
                    <col className="w-[26%]" />
                    <col className="w-[16%]" />
                    <col className="w-[14%]" />
                    <col className="w-[10%]" />
                  </colgroup>
                  <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                    <tr>
                      <th className="p-3.5">{copy.optionalTable.name}</th>
                      <th className="p-3.5">{copy.optionalTable.job}</th>
                      <th className="p-3.5">{copy.optionalTable.stages}</th>
                      <th className="p-3.5">{copy.optionalTable.status}</th>
                      <th className="p-3.5">{copy.optionalTable.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {filteredOptional.map((path) => (
                      <tr key={path.name} className="hover:bg-surface-selected/50">
                        <td className="p-3.5 font-semibold text-text-primary">{path.name}</td>
                        <td className="p-3.5 text-text-secondary">{path.job}</td>
                        <td className="p-3.5 text-text-secondary">{path.stages}</td>
                        <td className="p-3.5">
                          <span
                            className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                              path.status === "Aktif"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-gray-100 text-gray-700"
                            }`}
                          >
                            {path.status}
                          </span>
                        </td>
                        <td className="p-3.5">
                          <button
                            type="button"
                            onClick={() => setNotice(copy.notice(copy.edit))}
                            className="text-action-link hover:underline"
                          >
                            {copy.edit}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[30%]" />
                  <col className="w-[20%]" />
                  <col className="w-[14%]" />
                  <col className="w-[13%]" />
                  <col className="w-[13%]" />
                  <col className="w-[10%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.table.name}</th>
                    <th className="p-3.5">{copy.table.job}</th>
                    <th className="p-3.5">{copy.table.stages}</th>
                    <th className="p-3.5">{copy.table.type}</th>
                    <th className="p-3.5">{copy.table.status}</th>
                    <th className="p-3.5">{copy.table.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredPaths.map((path) => (
                    <tr key={path.name} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium text-text-primary">{path.name}</td>
                      <td className="p-3.5 text-text-secondary">{path.job}</td>
                      <td className="p-3.5 text-text-secondary">{path.stages}</td>
                      <td className="p-3.5">
                        <span className="inline-flex rounded-sm bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                          {path.type}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                            path.status === "Aktif"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {path.status}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => setNotice(copy.notice(copy.edit))}
                          className="text-action-link hover:underline"
                        >
                          {copy.edit}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              )}
            </div>
          </div>
        )}

        {/* Tab: Aturan Penugasan */}
        {activeTab === "rules" && (
          <div className="space-y-4">
            <div>
              <button
                type="button"
                onClick={() => setNotice(copy.notice(copy.addRule))}
                className="rounded-sm bg-brand-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors"
              >
                {copy.addRule}
              </button>
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[1050px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[16%]" />
                  <col className="w-[24%]" />
                  <col className="w-[22%]" />
                  <col className="w-[16%]" />
                  <col className="w-[12%]" />
                  <col className="w-[10%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.rulesTable.rule}</th>
                    <th className="p-3.5">{copy.rulesTable.condition}</th>
                    <th className="p-3.5">{copy.rulesTable.path}</th>
                    <th className="p-3.5">{copy.rulesTable.appliesTo}</th>
                    <th className="p-3.5">{copy.rulesTable.status}</th>
                    <th className="p-3.5">{copy.rulesTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {rulesData.map((rule) => (
                    <tr key={rule.rule} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-semibold text-text-primary">{rule.rule}</td>
                      <td className="p-3.5">
                        <div className="space-y-1.5">
                          {rule.conditions.map((cond) => (
                            <span
                              key={cond}
                              className="block rounded-sm bg-[#F3F4F6] px-2.5 py-1 text-xs text-text-secondary"
                            >
                              {cond}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-3.5 text-text-secondary">{rule.path}</td>
                      <td className="p-3.5 text-text-secondary">{rule.appliesTo}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                            rule.status === "Aktif"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {rule.status}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => setNotice(copy.notice(copy.edit))}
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
          </div>
        )}

        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
