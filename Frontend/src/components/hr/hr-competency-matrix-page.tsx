"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { HrShell } from "./hr-shell";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";

const translations = {
  id: {
    pageTitle: "Matriks dan Gap Kompetensi",
    subtitles: {
      matrix: "Level tercapai karyawan per kompetensi dan kesenjangannya.",
      gap: "Kesenjangan level karyawan dan rekomendasi pelatihan untuk menutupnya.",
    },
    tabs: {
      matrix: "Matriks",
      gap: "Gap Analysis",
    },
    jobFilter: "Jabatan",
    competencyFilter: "Kompetensi",
    legend: {
      achieved: "Tercapai",
      gap: "Ada kesenjangan",
      notAssessed: "Belum dinilai",
    },
    matrixTable: {
      employee: "Karyawan",
    },
    gapTable: {
      employee: "Karyawan",
      competency: "Kompetensi",
      requiredLevel: "Level wajib",
      achievedLevel: "Level tercapai",
      difference: "Selisih",
      status: "Status",
      recommendation: "Rekomendasi pelatihan",
      action: "Aksi",
    },
    statuses: {
      met: "Terpenuhi",
      gap: "Kesenjangan",
    },
    assign: "Tugaskan",
    assignNotice: (name: string) =>
      `Penugasan pelatihan untuk "${name}" belum terhubung ke backend.`,
    close: "Tutup",
  },
  en: {
    pageTitle: "Competency Matrix and Gap",
    subtitles: {
      matrix: "Employees' achieved level per competency and the gaps.",
      gap: "Employee level gaps and training recommendations to close them.",
    },
    tabs: {
      matrix: "Matrix",
      gap: "Gap Analysis",
    },
    jobFilter: "Job title",
    competencyFilter: "Competency",
    legend: {
      achieved: "Achieved",
      gap: "Gap exists",
      notAssessed: "Not assessed",
    },
    matrixTable: {
      employee: "Employee",
    },
    gapTable: {
      employee: "Employee",
      competency: "Competency",
      requiredLevel: "Required level",
      achievedLevel: "Achieved level",
      difference: "Gap",
      status: "Status",
      recommendation: "Training recommendation",
      action: "Action",
    },
    statuses: {
      met: "Fulfilled",
      gap: "Gap",
    },
    assign: "Assign",
    assignNotice: (name: string) =>
      `Training assignment for "${name}" is not connected to backend yet.`,
    close: "Close",
  },
} as const;

const jobByName: Record<string, string> = {
  "Ayu Pratiwi": "Staf Operasional",
  "Bagas Ramadhan": "Analis Keuangan",
  "Citra Maharani": "Staf SDM",
  "Dimas Saputra": "Analis Sistem",
  "Nabila Putri": "Staf Layanan",
};

const jobOptions = [...new Set(Object.values(jobByName))];

const competencyColumns = [
  "Keselamatan kerja",
  "Kepatuhan SOP",
  "Analisis data",
  "Komunikasi pelanggan",
];

const matrixRows = [
  { employee: "Ayu Pratiwi", scores: ["3/3", "3/3", "2/3", "—"] },
  { employee: "Bagas Ramadhan", scores: ["—", "3/3", "2/3", "3/3"] },
  { employee: "Citra Maharani", scores: ["3/3", "3/3", "—", "2/3"] },
  { employee: "Dimas Saputra", scores: ["2/3", "3/3", "3/3", "—"] },
  { employee: "Nabila Putri", scores: ["—", "2/3", "2/3", "3/3"] },
];

const gapRows = [
  { employee: "Bagas Ramadhan", competency: "Keselamatan kerja", required: 3, achieved: 0, recommendation: "Keselamatan Kerja di Gudang" },
  { employee: "Dimas Saputra", competency: "Keselamatan kerja", required: 3, achieved: 2, recommendation: "Keselamatan Kerja di Gudang" },
  { employee: "Nabila Putri", competency: "Kepatuhan SOP", required: 3, achieved: 2, recommendation: "Konfirmasi SOP Perusahaan" },
  { employee: "Ayu Pratiwi", competency: "Analisis data", required: 3, achieved: 3, recommendation: "—" },
  { employee: "Citra Maharani", competency: "Komunikasi pelanggan", required: 3, achieved: 2, recommendation: "Komunikasi Pelanggan Dasar" },
];

const competencyOptions = [...new Set(gapRows.map((row) => row.competency))];

const scoreStyles: Record<string, string> = {
  "3/3": "bg-emerald-50 text-emerald-700",
  "2/3": "bg-amber-50 text-amber-700",
  "—": "bg-[#F3F4F6] text-[#6B7280]",
};

const statusStyles: Record<string, string> = {
  met: "bg-emerald-50 text-emerald-700",
  gap: "bg-amber-50 text-amber-700",
};

type Tab = "matrix" | "gap";

export default function HrCompetencyMatrixPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [tab, setTab] = useState<Tab>("matrix");
  const [jobFilter, setJobFilter] = useState("");
  const [competencyFilter, setCompetencyFilter] = useState("");
  const [notice, setNotice] = useState("");

  const filteredMatrix = matrixRows.filter(
    (row) => !jobFilter || jobByName[row.employee] === jobFilter,
  );
  const filteredGap = gapRows.filter(
    (row) =>
      (!jobFilter || jobByName[row.employee] === jobFilter) &&
      (!competencyFilter || row.competency === competencyFilter),
  );

  const tabs: { id: Tab; label: string }[] = [
    { id: "matrix", label: copy.tabs.matrix },
    { id: "gap", label: copy.tabs.gap },
  ];

  return (
    <HrShell
      activePage="competencyMatrix"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitles[tab]}</p>

        {/* Tab: Matriks / Gap Analysis */}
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
                  onClick={() => setTab(id)}
                  type="button"
                >
                  {label}
                </button>
              );
            })}
          </div>
        </nav>

        {tab === "matrix" ? (
          <>
            {/* Filter Jabatan + legenda status (kiri–kanan) */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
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

              <div className="sm:ml-auto flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                <span className="flex items-center gap-2">
                  <span className="inline-flex rounded-sm bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                    3/3
                  </span>
                  <span className="text-text-secondary">{copy.legend.achieved}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="inline-flex rounded-sm bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                    2/3
                  </span>
                  <span className="text-text-secondary">{copy.legend.gap}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="inline-flex rounded-sm bg-[#F3F4F6] px-2.5 py-0.5 text-xs font-medium text-[#6B7280]">
                    —
                  </span>
                  <span className="text-text-secondary">{copy.legend.notAssessed}</span>
                </span>
              </div>
            </div>

            {/* Tabel matriks kompetensi */}
            {filteredMatrix.length === 0 ? (
              <EmptyState />
            ) : (
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[800px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[20%]" />
                  <col className="w-[20%]" />
                  <col className="w-[20%]" />
                  <col className="w-[20%]" />
                  <col className="w-[20%]" />
                </colgroup>
                <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-primary">
                  <tr>
                    <th className="p-3.5">{copy.matrixTable.employee}</th>
                    {competencyColumns.map((column) => (
                      <th className="p-3.5" key={column}>
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredMatrix.map((row) => (
                    <tr className="hover:bg-surface-selected/50" key={row.employee}>
                      <td className="truncate p-3.5 font-medium text-text-primary">
                        {row.employee}
                      </td>
                      {row.scores.map((score, index) => (
                        <td className="p-3.5 text-center" key={competencyColumns[index]}>
                          <span
                            className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${scoreStyles[score]}`}
                          >
                            {score}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            )}
          </>
        ) : (
          <>
            {/* Filter Jabatan + Kompetensi */}
            <div className="flex flex-col gap-3 sm:flex-row">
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

              <div className="relative w-full sm:w-56">
                <select
                  aria-label={copy.competencyFilter}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                  onChange={(event) => setCompetencyFilter(event.target.value)}
                  value={competencyFilter}
                >
                  <option value="">{copy.competencyFilter}</option>
                  {competencyOptions.map((competency) => (
                    <option key={competency} value={competency}>
                      {competency}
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
                  { key: "competency", label: copy.competencyFilter, onChange: setCompetencyFilter, options: competencyOptions, placeholder: copy.competencyFilter, value: competencyFilter },
                ]}
                onReset={() => {
                  setJobFilter("");
                  setCompetencyFilter("");
                }}
              />
            </div>

            {/* Tabel gap analysis */}
            {filteredGap.length === 0 ? (
              <EmptyState />
            ) : (
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[1050px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[15%]" />
                  <col className="w-[14%]" />
                  <col className="w-[10%]" />
                  <col className="w-[11%]" />
                  <col className="w-[9%]" />
                  <col className="w-[14%]" />
                  <col className="w-[15%]" />
                  <col className="w-[12%]" />
                </colgroup>
                <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-primary">
                  <tr>
                    <th className="p-3.5">{copy.gapTable.employee}</th>
                    <th className="p-3.5">{copy.gapTable.competency}</th>
                    <th className="p-3.5 text-center">{copy.gapTable.requiredLevel}</th>
                    <th className="p-3.5 text-center">{copy.gapTable.achievedLevel}</th>
                    <th className="p-3.5 text-center">{copy.gapTable.difference}</th>
                    <th className="p-3.5">{copy.gapTable.status}</th>
                    <th className="p-3.5">{copy.gapTable.recommendation}</th>
                    <th className="p-3.5">{copy.gapTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredGap.map((row) => {
                    const difference = row.required - row.achieved;
                    const status = difference === 0 ? "met" : "gap";
                    return (
                      <tr className="hover:bg-surface-selected/50" key={`${row.employee}-${row.competency}`}>
                        <td className="truncate p-3.5 font-medium text-text-primary">
                          {row.employee}
                        </td>
                        <td className="truncate p-3.5 text-text-secondary">{row.competency}</td>
                        <td className="p-3.5 text-center text-text-secondary">{row.required}</td>
                        <td className="p-3.5 text-center text-text-secondary">{row.achieved}</td>
                        <td className="p-3.5 text-center text-text-secondary">{difference}</td>
                        <td className="p-3.5">
                          <span
                            className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}
                          >
                            {copy.statuses[status as keyof typeof copy.statuses]}
                          </span>
                        </td>
                        <td className="truncate p-3.5 text-text-secondary">{row.recommendation}</td>
                        <td className="p-3.5">
                          <button
                            className="text-[#2563EB] hover:opacity-80"
                            onClick={() => setNotice(copy.assignNotice(row.employee))}
                            type="button"
                          >
                            {copy.assign}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            )}
          </>
        )}

        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </HrShell>
  );
}
