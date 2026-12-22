"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ChevronDown } from "lucide-react";
import { Toast } from "@/components/ui/toast";

const translations = {
  id: {
    pageTitle: "Kompetensi",
    subtitle: "Kelola kerangka kompetensi, standar posisi, matriks, dan gap analysis.",
    positionStandardSubtitle: "Level wajib setiap kompetensi untuk tiap jabatan.",
    matrixSubtitle: "Level tercapai karyawan per kompetensi.",
    practiceSubtitle: "Penilaian praktik per kompetensi oleh Manager.",
    gapSubtitle: "Kesenjangan level karyawan dan rekomendasi pelatihannya.",
    competencyFilter: "Kompetensi",
    gapTable: {
      employee: "Karyawan",
      competency: "Kompetensi",
      requiredLevel: "Level wajib",
      achievedLevel: "Level tercapai",
      difference: "Selisih",
      recommendation: "Rekomendasi",
      action: "Aksi",
    },
    assign: "Tugaskan",
    employeeFilter: "Karyawan",
    assessorFilter: "Penilai",
    practiceTable: {
      employee: "Karyawan",
      competency: "Kompetensi",
      assessor: "Penilai",
      score: "Skor",
      date: "Tanggal",
      status: "Status",
      action: "Aksi",
    },
    practiceStatuses: {
      done: "Selesai",
      inReview: "Dalam tinjauan",
    },
    view: "Lihat",
    legendLabel: "Keterangan",
    legend: {
      meets: "Memenuhi",
      notMeets: "Belum memenuhi",
      notAssessed: "Belum dinilai",
    },
    matrixTable: {
      employee: "Karyawan",
    },
    addStandard: "Tambah standar",
    jobFilter: "Jabatan",
    positionTable: {
      job: "Jabatan",
      competency: "Kompetensi",
      requiredLevel: "Level Wajib",
      created: "Dibuat",
      status: "Status",
      action: "Aksi",
    },
    tabs: {
      framework: "Kerangka",
      positionStandard: "Standar Posisi",
      matrix: "Matriks",
      practiceEvaluation: "Evaluasi Praktik",
      gapAnalysis: "Analisis Kesenjangan",
    },
    positionFilter: "Posisi",
    table: {
      competency: "Kompetensi",
      category: "Kategori",
      requiredLevel: "Level wajib",
      holders: "Jumlah pemegang",
      status: "Status",
      action: "Aksi",
    },
    edit: "Ubah",
    notice: (action: string) => `Aksi "${action}" belum terhubung ke backend.`,
  },
  en: {
    pageTitle: "Competencies",
    subtitle: "Manage competency frameworks, position standards, matrices, and gap analysis.",
    positionStandardSubtitle: "Required competency level for each job title.",
    matrixSubtitle: "Achieved competency level per employee.",
    practiceSubtitle: "Practice assessment per competency by Manager.",
    gapSubtitle: "Employee level gaps and their training recommendations.",
    competencyFilter: "Competency",
    gapTable: {
      employee: "Employee",
      competency: "Competency",
      requiredLevel: "Required level",
      achievedLevel: "Achieved level",
      difference: "Difference",
      recommendation: "Recommendation",
      action: "Action",
    },
    assign: "Assign",
    employeeFilter: "Employee",
    assessorFilter: "Assessor",
    practiceTable: {
      employee: "Employee",
      competency: "Competency",
      assessor: "Assessor",
      score: "Score",
      date: "Date",
      status: "Status",
      action: "Action",
    },
    practiceStatuses: {
      done: "Done",
      inReview: "In review",
    },
    view: "View",
    legendLabel: "Legend",
    legend: {
      meets: "Meets",
      notMeets: "Not meeting",
      notAssessed: "Not assessed",
    },
    matrixTable: {
      employee: "Employee",
    },
    addStandard: "Add standard",
    jobFilter: "Job title",
    positionTable: {
      job: "Job title",
      competency: "Competency",
      requiredLevel: "Required level",
      created: "Created",
      status: "Status",
      action: "Action",
    },
    tabs: {
      framework: "Framework",
      positionStandard: "Position Standard",
      matrix: "Matrix",
      practiceEvaluation: "Practice Evaluation",
      gapAnalysis: "Gap Analysis",
    },
    positionFilter: "Position",
    table: {
      competency: "Competency",
      category: "Category",
      requiredLevel: "Required level",
      holders: "Holders count",
      status: "Status",
      action: "Action",
    },
    edit: "Edit",
    notice: (action: string) => `Action "${action}" is not connected to backend yet.`,
  },
} as const;

const frameworkData = [
  { competency: "Komunikasi Efektif", category: "Kompetensi inti", level: 3, holders: 128, status: "Aktif" },
  { competency: "Kepemimpinan Tim", category: "Kepemimpinan", level: 4, holders: 32, status: "Aktif" },
  { competency: "Analisis Data", category: "Teknis", level: 3, holders: 46, status: "Draf" },
  { competency: "Pelayanan Pelanggan", category: "Layanan", level: 3, holders: 75, status: "Aktif" },
  { competency: "Pengelolaan Risiko", category: "Manajerial", level: 4, holders: 24, status: "Draf" },
];

const positionStandardData = [
  { job: "Analis Operasional", competency: "Analisis Data", level: 3, created: "02 Des 2026", status: "Aktif" },
  { job: "Penyelia Operasional", competency: "Kepemimpinan Tim", level: 4, created: "03 Des 2026", status: "Aktif" },
  { job: "Staf Layanan", competency: "Pelayanan Pelanggan", level: 3, created: "04 Des 2026", status: "Aktif" },
  { job: "Staf Administrasi", competency: "Komunikasi Efektif", level: 3, created: "05 Des 2026", status: "Aktif" },
  { job: "Analis Risiko", competency: "Pengelolaan Risiko", level: 4, created: "07 Des 2026", status: "Draf" },
];

const matrixColumns = ["Komunikasi Efektif", "Kepemimpinan Tim", "Analisis Data", "Pelayanan Pelanggan"];

const matrixData = [
  { employee: "Ayu Pratiwi", job: "Staf Operasional", values: ["3/3", "—", "2/3", "—"] },
  { employee: "Bagas Ramadhan", job: "Penyelia Operasional", values: ["3/3", "3/4", "3/3", "—"] },
  { employee: "Citra Maharani", job: "Staf Layanan", values: ["3/3", "—", "—", "2/3"] },
  { employee: "Dimas Saputra", job: "Staf Administrasi", values: ["2/3", "—", "3/3", "—"] },
  { employee: "Nabila Putri", job: "Analis Operasional", values: ["3/3", "—", "—", "1/3"] },
];

const practiceEvaluationData = [
  { employee: "Ayu Pratiwi", competency: "Analisis Data", assessor: "Rina Wibowo", score: 76, date: "07 Des 2026", status: "Selesai" },
  { employee: "Bagas Ramadhan", competency: "Kepemimpinan Tim", assessor: "Arif Pranata", score: 81, date: "07 Des 2026", status: "Selesai" },
  { employee: "Citra Maharani", competency: "Pelayanan Pelanggan", assessor: "Sari Dewi", score: 74, date: "08 Des 2026", status: "Selesai" },
  { employee: "Dimas Saputra", competency: "Komunikasi Efektif", assessor: "Rina Wibowo", score: 72, date: "08 Des 2026", status: "Selesai" },
  { employee: "Nabila Putri", competency: "Pelayanan Pelanggan", assessor: "Sari Dewi", score: 64, date: "09 Des 2026", status: "Dalam tinjauan" },
];

const gapAnalysisData = [
  { employee: "Ayu Pratiwi", job: "Staf Operasional", competency: "Analisis Data", required: 3, achieved: 2, recommendation: "Analisis Data Dasar" },
  { employee: "Bagas Ramadhan", job: "Penyelia Operasional", competency: "Kepemimpinan Tim", required: 4, achieved: 3, recommendation: "Kepemimpinan Tim" },
  { employee: "Citra Maharani", job: "Staf Layanan", competency: "Pelayanan Pelanggan", required: 3, achieved: 2, recommendation: "Standar Layanan Pelanggan" },
  { employee: "Dimas Saputra", job: "Staf Administrasi", competency: "Komunikasi Efektif", required: 3, achieved: 2, recommendation: "Komunikasi di Tempat Kerja" },
  { employee: "Nabila Putri", job: "Analis Operasional", competency: "Pelayanan Pelanggan", required: 3, achieved: 1, recommendation: "Dasar Pelayanan Pelanggan" },
];

function matrixValueClass(value: string) {
  if (value === "—") return "text-gray-400";
  const [achieved, required] = value.split("/").map(Number);
  return achieved >= required ? "text-emerald-600" : "text-amber-600";
}

export default function SuperadminCompetenciesPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<
    "framework" | "positionStandard" | "matrix" | "practiceEvaluation" | "gapAnalysis"
  >("framework");
  const [positionFilter, setPositionFilter] = useState("");
  const [jobFilter, setJobFilter] = useState("");
  const [matrixJobFilter, setMatrixJobFilter] = useState("");
  const [practiceEmployeeFilter, setPracticeEmployeeFilter] = useState("");
  const [practiceAssessorFilter, setPracticeAssessorFilter] = useState("");
  const [gapJobFilter, setGapJobFilter] = useState("");
  const [gapCompetencyFilter, setGapCompetencyFilter] = useState("");
  const [notice, setNotice] = useState("");

  const filteredFramework = frameworkData.filter(
    (item) =>
      !positionFilter ||
      item.competency.toLowerCase().includes(positionFilter.toLowerCase()) ||
      item.category.toLowerCase().includes(positionFilter.toLowerCase()),
  );

  const filteredPositionStandards = positionStandardData.filter(
    (item) => !jobFilter || item.job === jobFilter,
  );

  const jobOptions = [...new Set(positionStandardData.map((item) => item.job))];

  const filteredMatrix = matrixData.filter(
    (item) => !matrixJobFilter || item.job === matrixJobFilter,
  );

  const matrixJobOptions = [...new Set(matrixData.map((item) => item.job))];

  const filteredPractice = practiceEvaluationData.filter(
    (item) =>
      (!practiceEmployeeFilter || item.employee === practiceEmployeeFilter) &&
      (!practiceAssessorFilter || item.assessor === practiceAssessorFilter),
  );

  const practiceEmployeeOptions = [...new Set(practiceEvaluationData.map((item) => item.employee))];
  const practiceAssessorOptions = [...new Set(practiceEvaluationData.map((item) => item.assessor))];

  const filteredGap = gapAnalysisData.filter(
    (item) =>
      (!gapJobFilter || item.job === gapJobFilter) &&
      (!gapCompetencyFilter || item.competency === gapCompetencyFilter),
  );

  const gapJobOptions = [...new Set(gapAnalysisData.map((item) => item.job))];
  const gapCompetencyOptions = [...new Set(gapAnalysisData.map((item) => item.competency))];

  return (
    <SuperadminShell
      activePage="competencies"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">
          {activeTab === "positionStandard"
            ? copy.positionStandardSubtitle
            : activeTab === "matrix"
            ? copy.matrixSubtitle
            : activeTab === "practiceEvaluation"
            ? copy.practiceSubtitle
            : activeTab === "gapAnalysis"
            ? copy.gapSubtitle
            : copy.subtitle}
        </p>

        {/* Tabs */}
        <div className="border-b border-border-default">
          <nav aria-label="Tabs" className="flex gap-8">
            {(
              [
                "framework",
                "positionStandard",
                "matrix",
                "practiceEvaluation",
                "gapAnalysis",
              ] as const
            ).map((tab) => {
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

        {/* Tab 1: Kerangka */}
        {activeTab === "framework" && (
          <div className="space-y-4">
            <div className="relative w-full sm:w-64">
              <input
                aria-label={copy.positionFilter}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy"
                onChange={(e) => setPositionFilter(e.target.value)}
                placeholder={copy.positionFilter}
                type="search"
                value={positionFilter}
              />
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[24%]" />
                  <col className="w-[20%]" />
                  <col className="w-[14%]" />
                  <col className="w-[18%]" />
                  <col className="w-[14%]" />
                  <col className="w-[10%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.table.competency}</th>
                    <th className="p-3.5">{copy.table.category}</th>
                    <th className="p-3.5">{copy.table.requiredLevel}</th>
                    <th className="p-3.5">{copy.table.holders}</th>
                    <th className="p-3.5">{copy.table.status}</th>
                    <th className="p-3.5">{copy.table.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredFramework.map((item) => (
                    <tr key={item.competency} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 text-text-primary">{item.competency}</td>
                      <td className="p-3.5 text-text-secondary">{item.category}</td>
                      <td className="p-3.5 text-text-secondary">{item.level}</td>
                      <td className="p-3.5 text-text-secondary">{item.holders}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                            item.status === "Aktif"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {item.status}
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

        {/* Tab 2: Standar Posisi */}
        {activeTab === "positionStandard" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <select
                  aria-label={copy.jobFilter}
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

              <FilterTrigger
                fields={[
                  { key: "job", label: copy.jobFilter, onChange: setJobFilter, options: jobOptions, placeholder: copy.jobFilter, value: jobFilter },
                ]}
                onReset={() => setJobFilter("")}
              />

              <button
                type="button"
                onClick={() => setNotice(copy.notice(copy.addStandard))}
                className="rounded-sm bg-brand-navy px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors"
              >
                {copy.addStandard}
              </button>
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[22%]" />
                  <col className="w-[22%]" />
                  <col className="w-[14%]" />
                  <col className="w-[16%]" />
                  <col className="w-[14%]" />
                  <col className="w-[12%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.positionTable.job}</th>
                    <th className="p-3.5">{copy.positionTable.competency}</th>
                    <th className="p-3.5">{copy.positionTable.requiredLevel}</th>
                    <th className="p-3.5">{copy.positionTable.created}</th>
                    <th className="p-3.5">{copy.positionTable.status}</th>
                    <th className="p-3.5">{copy.positionTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredPositionStandards.map((item) => (
                    <tr key={`${item.job}-${item.competency}`} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 text-text-primary">{item.job}</td>
                      <td className="p-3.5 text-text-secondary">{item.competency}</td>
                      <td className="p-3.5 text-text-secondary">{item.level}</td>
                      <td className="p-3.5 text-text-secondary">{item.created}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                            item.status === "Aktif"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {item.status}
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

        {/* Tab 3: Matriks */}
        {activeTab === "matrix" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <select
                  aria-label={copy.jobFilter}
                  value={matrixJobFilter}
                  onChange={(e) => setMatrixJobFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.jobFilter}</option>
                  {matrixJobOptions.map((job) => (
                    <option key={job} value={job}>
                      {job}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <FilterTrigger
                fields={[
                  { key: "job", label: copy.jobFilter, onChange: setMatrixJobFilter, options: matrixJobOptions, placeholder: copy.jobFilter, value: matrixJobFilter },
                ]}
                onReset={() => setMatrixJobFilter("")}
              />

              <div className="flex flex-wrap items-center gap-4 text-xs font-medium sm:ml-auto">
                <span className="text-text-primary">{copy.legendLabel}:</span>
                <span className="text-emerald-600">3/3 {copy.legend.meets}</span>
                <span className="text-amber-600">2/3 {copy.legend.notMeets}</span>
                <span className="text-gray-400">— {copy.legend.notAssessed}</span>
              </div>
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[850px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[24%]" />
                  <col className="w-[19%]" />
                  <col className="w-[19%]" />
                  <col className="w-[19%]" />
                  <col className="w-[19%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.matrixTable.employee}</th>
                    {matrixColumns.map((column) => (
                      <th key={column} className="p-3.5 text-center">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredMatrix.map((item) => (
                    <tr key={item.employee} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 text-text-primary">{item.employee}</td>
                      {item.values.map((value, index) => (
                        <td
                          key={`${item.employee}-${matrixColumns[index]}`}
                          className={`p-3.5 text-center font-medium ${matrixValueClass(value)}`}
                        >
                          {value}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 4: Evaluasi Praktik */}
        {activeTab === "practiceEvaluation" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <select
                  aria-label={copy.employeeFilter}
                  value={practiceEmployeeFilter}
                  onChange={(e) => setPracticeEmployeeFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.employeeFilter}</option>
                  {practiceEmployeeOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <div className="relative w-full sm:w-64">
                <select
                  aria-label={copy.assessorFilter}
                  value={practiceAssessorFilter}
                  onChange={(e) => setPracticeAssessorFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.assessorFilter}</option>
                  {practiceAssessorOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <FilterTrigger
                fields={[
                  { key: "employee", label: copy.employeeFilter, onChange: setPracticeEmployeeFilter, options: practiceEmployeeOptions, placeholder: copy.employeeFilter, value: practiceEmployeeFilter },
                  { key: "assessor", label: copy.assessorFilter, onChange: setPracticeAssessorFilter, options: practiceAssessorOptions, placeholder: copy.assessorFilter, value: practiceAssessorFilter },
                ]}
                onReset={() => {
                  setPracticeEmployeeFilter("");
                  setPracticeAssessorFilter("");
                }}
              />
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[950px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[17%]" />
                  <col className="w-[20%]" />
                  <col className="w-[17%]" />
                  <col className="w-[10%]" />
                  <col className="w-[15%]" />
                  <col className="w-[13%]" />
                  <col className="w-[8%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.practiceTable.employee}</th>
                    <th className="p-3.5">{copy.practiceTable.competency}</th>
                    <th className="p-3.5">{copy.practiceTable.assessor}</th>
                    <th className="p-3.5">{copy.practiceTable.score}</th>
                    <th className="p-3.5">{copy.practiceTable.date}</th>
                    <th className="p-3.5">{copy.practiceTable.status}</th>
                    <th className="p-3.5">{copy.practiceTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredPractice.map((item) => (
                    <tr key={`${item.employee}-${item.competency}`} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 text-text-primary">{item.employee}</td>
                      <td className="p-3.5 text-text-secondary">{item.competency}</td>
                      <td className="p-3.5 text-text-secondary">{item.assessor}</td>
                      <td className="p-3.5 text-text-secondary">{item.score}</td>
                      <td className="p-3.5 text-text-secondary">{item.date}</td>
                      <td className="p-3.5">
                        <span
                          className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${
                            item.status === "Selesai"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {item.status === "Selesai"
                            ? copy.practiceStatuses.done
                            : copy.practiceStatuses.inReview}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => setNotice(copy.notice(copy.view))}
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

        {/* Tab 5: Analisis Kesenjangan (Gap Analysis) */}
        {activeTab === "gapAnalysis" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <select
                  aria-label={copy.jobFilter}
                  value={gapJobFilter}
                  onChange={(e) => setGapJobFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.jobFilter}</option>
                  {gapJobOptions.map((job) => (
                    <option key={job} value={job}>
                      {job}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <div className="relative w-full sm:w-64">
                <select
                  aria-label={copy.competencyFilter}
                  value={gapCompetencyFilter}
                  onChange={(e) => setGapCompetencyFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.competencyFilter}</option>
                  {gapCompetencyOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <FilterTrigger
                fields={[
                  { key: "job", label: copy.jobFilter, onChange: setGapJobFilter, options: gapJobOptions, placeholder: copy.jobFilter, value: gapJobFilter },
                  { key: "competency", label: copy.competencyFilter, onChange: setGapCompetencyFilter, options: gapCompetencyOptions, placeholder: copy.competencyFilter, value: gapCompetencyFilter },
                ]}
                onReset={() => {
                  setGapJobFilter("");
                  setGapCompetencyFilter("");
                }}
              />
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[1000px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[15%]" />
                  <col className="w-[18%]" />
                  <col className="w-[12%]" />
                  <col className="w-[14%]" />
                  <col className="w-[10%]" />
                  <col className="w-[22%]" />
                  <col className="w-[9%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.gapTable.employee}</th>
                    <th className="p-3.5">{copy.gapTable.competency}</th>
                    <th className="p-3.5">{copy.gapTable.requiredLevel}</th>
                    <th className="p-3.5">{copy.gapTable.achievedLevel}</th>
                    <th className="p-3.5">{copy.gapTable.difference}</th>
                    <th className="p-3.5">{copy.gapTable.recommendation}</th>
                    <th className="p-3.5">{copy.gapTable.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredGap.map((item) => (
                    <tr key={`${item.employee}-${item.competency}`} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 text-text-primary">{item.employee}</td>
                      <td className="p-3.5 text-text-secondary">{item.competency}</td>
                      <td className="p-3.5 text-text-secondary">{item.required}</td>
                      <td className="p-3.5 text-text-secondary">{item.achieved}</td>
                      <td className="p-3.5 text-text-secondary">{item.required - item.achieved}</td>
                      <td className="p-3.5 text-text-secondary">{item.recommendation}</td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => setNotice(copy.notice(copy.assign))}
                          className="text-action-link hover:underline"
                        >
                          {copy.assign}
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
