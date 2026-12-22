"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ChevronDown } from "lucide-react";
import { ExportPanel } from "@/components/ui/export-panel";
import { Toast } from "@/components/ui/toast";

const translations = {
  id: {
    pageTitle: "Laporan",
    subtitle: "Unduh laporan penyelesaian, kepatuhan, asesmen, dan kompetensi.",
    sopSubtitle: "Kepatuhan konfirmasi SOP per departemen.",
    assessmentSubtitle: "Jumlah dan persentase karyawan yang lulus asesmen wajib.",
    competencySubtitle: "Kompetensi yang sudah mencapai level wajib per jabatan.",
    assessmentLabel: "Asesmen",
    allAssessments: "Semua asesmen",
    jobLabel: "Jabatan",
    allJobs: "Semua jabatan",
    typeFilter: "Jenis Laporan",
    periodFilter: "Periode",
    download: "Unduh",
    tabs: {
      mandatoryCompletion: "Penyelesaian Wajib",
      sopCompliance: "Kepatuhan SOP",
      assessmentPass: "Asesmen Lulus",
      competencyFulfilled: "Kompetensi Terpenuhi",
    },
    table: {
      name: "Nama laporan",
      type: "Jenis",
      created: "Dibuat",
      format: "Format",
      action: "Aksi",
    },
    sopTable: {
      name: "Nama laporan",
      department: "Departemen",
      confirmed: "Dikonfirmasi",
      unconfirmed: "Belum konfirmasi",
      percentage: "Persentase",
      format: "Format",
      action: "Aksi",
    },
    assessmentTable: {
      name: "Nama laporan",
      assessment: "Asesmen",
      participants: "Peserta",
      passed: "Lulus",
      failed: "Tidak lulus",
      percentage: "Persentase",
      format: "Format",
      action: "Aksi",
    },
    competencyTable: {
      name: "Nama laporan",
      job: "Jabatan",
      competency: "Kompetensi",
      fulfilled: "Terpenuhi",
      unfulfilled: "Belum terpenuhi",
      percentage: "Persentase",
      format: "Format",
      action: "Aksi",
    },
    sopPeriods: {
      "agustus-2026": "Agustus 2026",
      "juli-2026": "Juli 2026",
    },
    notice: (action: string) => `Aksi "${action}" belum terhubung ke backend.`,
  },
  en: {
    pageTitle: "Reports",
    subtitle: "Download completion, compliance, assessment, and competency reports.",
    sopSubtitle: "SOP confirmation compliance per department.",
    assessmentSubtitle: "Count and percentage of employees who passed mandatory assessments.",
    competencySubtitle: "Competencies that have reached the required level per job title.",
    assessmentLabel: "Assessment",
    allAssessments: "All assessments",
    jobLabel: "Job title",
    allJobs: "All job titles",
    typeFilter: "Report type",
    periodFilter: "Period",
    download: "Download",
    tabs: {
      mandatoryCompletion: "Mandatory Completion",
      sopCompliance: "SOP Compliance",
      assessmentPass: "Assessment Pass",
      competencyFulfilled: "Competency Fulfilled",
    },
    table: {
      name: "Report name",
      type: "Type",
      created: "Created",
      format: "Format",
      action: "Action",
    },
    sopTable: {
      name: "Report name",
      department: "Department",
      confirmed: "Confirmed",
      unconfirmed: "Unconfirmed",
      percentage: "Percentage",
      format: "Format",
      action: "Action",
    },
    assessmentTable: {
      name: "Report name",
      assessment: "Assessment",
      participants: "Participants",
      passed: "Passed",
      failed: "Failed",
      percentage: "Percentage",
      format: "Format",
      action: "Action",
    },
    competencyTable: {
      name: "Report name",
      job: "Job title",
      competency: "Competency",
      fulfilled: "Fulfilled",
      unfulfilled: "Unfulfilled",
      percentage: "Percentage",
      format: "Format",
      action: "Action",
    },
    sopPeriods: {
      "agustus-2026": "August 2026",
      "juli-2026": "July 2026",
    },
    notice: (action: string) => `Action "${action}" is not connected to backend yet.`,
  },
} as const;

type TabId = "mandatoryCompletion" | "sopCompliance" | "assessmentPass" | "competencyFulfilled";

const reportRows = [
  { name: "Penyelesaian Pembelajaran Wajib", type: "Penyelesaian", created: "08 Des 2026", period: "Desember 2026", format: "XLSX" },
  { name: "Kepatuhan SOP Bulanan", type: "Kepatuhan SOP", created: "07 Des 2026", period: "Desember 2026", format: "PDF" },
  { name: "Hasil Asesmen Karyawan", type: "Asesmen", created: "06 Des 2026", period: "Desember 2026", format: "XLSX" },
  { name: "Pemetaan Kompetensi Karyawan", type: "Kompetensi", created: "05 Des 2026", period: "Desember 2026", format: "XLSX" },
  { name: "Ringkasan Pembelajaran Departemen", type: "Penyelesaian", created: "04 Des 2026", period: "Desember 2026", format: "PDF" },
];

const typeOptions = [...new Set(reportRows.map((row) => row.type))];
const periodOptions = [...new Set(reportRows.map((row) => row.period))];

const sopReportRows = [
  { name: "Konfirmasi SOP Operasional", department: "Operasional", confirmed: 96, unconfirmed: 4, percentage: "96%", format: "XLSX" },
  { name: "Konfirmasi SOP SDM", department: "SDM", confirmed: 38, unconfirmed: 2, percentage: "95%", format: "XLSX" },
  { name: "Konfirmasi SOP Keuangan", department: "Keuangan", confirmed: 47, unconfirmed: 3, percentage: "94%", format: "XLSX" },
  { name: "Konfirmasi SOP TI", department: "Teknologi Informasi", confirmed: 45, unconfirmed: 5, percentage: "90%", format: "XLSX" },
  { name: "Konfirmasi SOP Layanan", department: "Layanan Pelanggan", confirmed: 54, unconfirmed: 6, percentage: "90%", format: "XLSX" },
];

const assessmentReportRows = [
  { name: "Kelulusan K3 Dasar", assessment: "K3 Dasar", participants: 100, passed: 94, failed: 6, percentage: "94%", format: "XLSX" },
  { name: "Kelulusan Keamanan Data", assessment: "Keamanan Data", participants: 80, passed: 72, failed: 8, percentage: "90%", format: "XLSX" },
  { name: "Kelulusan Etika Kerja", assessment: "Etika Kerja", participants: 60, passed: 57, failed: 3, percentage: "95%", format: "XLSX" },
  { name: "Kelulusan SOP Layanan", assessment: "SOP Layanan Pelanggan", participants: 50, passed: 44, failed: 6, percentage: "88%", format: "XLSX" },
  { name: "Kelulusan Orientasi", assessment: "Orientasi Karyawan", participants: 40, passed: 38, failed: 2, percentage: "95%", format: "XLSX" },
];

const assessmentOptions = [...new Set(assessmentReportRows.map((row) => row.assessment))];

const competencyReportRows = [
  { name: "Kompetensi Operasional", job: "Operator Produksi", competency: "Keselamatan kerja", fulfilled: 50, unfulfilled: 10, percentage: "83,3%", format: "XLSX" },
  { name: "Kompetensi Layanan", job: "Staf Layanan", competency: "Penanganan keluhan", fulfilled: 36, unfulfilled: 4, percentage: "90%", format: "XLSX" },
  { name: "Kompetensi Keuangan", job: "Analis Keuangan", competency: "Analisis anggaran", fulfilled: 27, unfulfilled: 3, percentage: "90%", format: "XLSX" },
  { name: "Kompetensi TI", job: "Administrator TI", competency: "Keamanan sistem", fulfilled: 18, unfulfilled: 2, percentage: "90%", format: "XLSX" },
  { name: "Kompetensi Gudang", job: "Staf Gudang", competency: "Pengelolaan stok", fulfilled: 28, unfulfilled: 7, percentage: "80%", format: "XLSX" },
];

const competencyJobOptions = [...new Set(competencyReportRows.map((row) => row.job))];

type DownloadButtonProps = {
  label: string;
  periodPlaceholder: string;
  periodOptions: string[];
  onDownload: () => void;
};

function DownloadButton({ label, periodPlaceholder, periodOptions, onDownload }: DownloadButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="rounded-sm bg-brand-navy px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-sidebar transition-colors"
      >
        {label}
      </button>
      {open && (
        <>
          <div
            aria-hidden="true"
            className="fixed inset-0 z-20"
            onClick={() => setOpen(false)}
          />
          <div className="absolute left-0 top-full z-30 mt-2">
            <ExportPanel
              onDownload={() => {
                setOpen(false);
                onDownload();
              }}
              onCancel={() => setOpen(false)}
              periodOptions={periodOptions}
              periodPlaceholder={periodPlaceholder}
            />
          </div>
        </>
      )}
    </div>
  );
}

export default function SuperadminReportsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<TabId>("mandatoryCompletion");
  const [typeFilter, setTypeFilter] = useState("");
  const [periodFilter, setPeriodFilter] = useState("");
  const [sopPeriod, setSopPeriod] = useState("agustus-2026");
  const [assessmentFilter, setAssessmentFilter] = useState("");
  const [assessmentPeriod, setAssessmentPeriod] = useState("agustus-2026");
  const [competencyJob, setCompetencyJob] = useState("");
  const [competencyPeriod, setCompetencyPeriod] = useState("agustus-2026");
  const [notice, setNotice] = useState("");

  const filteredAssessmentRows = assessmentReportRows.filter(
    (row) => !assessmentFilter || row.assessment === assessmentFilter,
  );

  const filteredCompetencyRows = competencyReportRows.filter(
    (row) => !competencyJob || row.job === competencyJob,
  );

  const rows = reportRows.filter(
    (row) => (!typeFilter || row.type === typeFilter) && (!periodFilter || row.period === periodFilter),
  );

  return (
    <SuperadminShell
      activePage="reports"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">
          {activeTab === "sopCompliance"
            ? copy.sopSubtitle
            : activeTab === "assessmentPass"
            ? copy.assessmentSubtitle
            : activeTab === "competencyFulfilled"
            ? copy.competencySubtitle
            : copy.subtitle}
        </p>

        {/* Filter + Unduh di atas tab, sesuai desain */}
        {activeTab === "sopCompliance" ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div>
              <label
                className="mb-1.5 block text-xs font-medium text-text-secondary"
                htmlFor="sop-period"
              >
                {copy.periodFilter}
              </label>
              <select
                id="sop-period"
                value={sopPeriod}
                onChange={(e) => setSopPeriod(e.target.value)}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy sm:w-48"
              >
                {Object.entries(copy.sopPeriods).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <FilterTrigger
              fields={[
                { key: "period", label: copy.periodFilter, onChange: setSopPeriod, options: Object.entries(copy.sopPeriods).map(([value, label]) => ({ value, label })), placeholder: copy.periodFilter, value: sopPeriod },
              ]}
              onReset={() => setSopPeriod("agustus-2026")}
            />

            <DownloadButton
              label={copy.download}
              onDownload={() => setNotice(copy.notice(copy.download))}
              periodOptions={Object.values(copy.sopPeriods)}
              periodPlaceholder={copy.periodFilter}
            />
          </div>
        ) : activeTab === "assessmentPass" ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div>
              <label
                className="mb-1.5 block text-xs font-medium text-text-secondary"
                htmlFor="assessment-filter"
              >
                {copy.assessmentLabel}
              </label>
              <select
                id="assessment-filter"
                value={assessmentFilter}
                onChange={(e) => setAssessmentFilter(e.target.value)}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy sm:w-64"
              >
                <option value="">{copy.allAssessments}</option>
                {assessmentOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-medium text-text-secondary"
                htmlFor="assessment-period"
              >
                {copy.periodFilter}
              </label>
              <select
                id="assessment-period"
                value={assessmentPeriod}
                onChange={(e) => setAssessmentPeriod(e.target.value)}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy sm:w-48"
              >
                {Object.entries(copy.sopPeriods).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <FilterTrigger
              fields={[
                { key: "assessment", label: copy.assessmentLabel, onChange: setAssessmentFilter, options: assessmentOptions, placeholder: copy.allAssessments, value: assessmentFilter },
                { key: "period", label: copy.periodFilter, onChange: setAssessmentPeriod, options: Object.entries(copy.sopPeriods).map(([value, label]) => ({ value, label })), placeholder: copy.periodFilter, value: assessmentPeriod },
              ]}
              onReset={() => {
                setAssessmentFilter("");
                setAssessmentPeriod("agustus-2026");
              }}
            />

            <DownloadButton
              label={copy.download}
              onDownload={() => setNotice(copy.notice(copy.download))}
              periodOptions={Object.values(copy.sopPeriods)}
              periodPlaceholder={copy.periodFilter}
            />
          </div>
        ) : activeTab === "competencyFulfilled" ? (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div>
              <label
                className="mb-1.5 block text-xs font-medium text-text-secondary"
                htmlFor="competency-job"
              >
                {copy.jobLabel}
              </label>
              <select
                id="competency-job"
                value={competencyJob}
                onChange={(e) => setCompetencyJob(e.target.value)}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy sm:w-64"
              >
                <option value="">{copy.allJobs}</option>
                {competencyJobOptions.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                className="mb-1.5 block text-xs font-medium text-text-secondary"
                htmlFor="competency-period"
              >
                {copy.periodFilter}
              </label>
              <select
                id="competency-period"
                value={competencyPeriod}
                onChange={(e) => setCompetencyPeriod(e.target.value)}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm text-text-secondary outline-none focus:border-brand-navy sm:w-48"
              >
                {Object.entries(copy.sopPeriods).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <FilterTrigger
              fields={[
                { key: "job", label: copy.jobLabel, onChange: setCompetencyJob, options: competencyJobOptions, placeholder: copy.allJobs, value: competencyJob },
                { key: "period", label: copy.periodFilter, onChange: setCompetencyPeriod, options: Object.entries(copy.sopPeriods).map(([value, label]) => ({ value, label })), placeholder: copy.periodFilter, value: competencyPeriod },
              ]}
              onReset={() => {
                setCompetencyJob("");
                setCompetencyPeriod("agustus-2026");
              }}
            />

            <DownloadButton
              label={copy.download}
              onDownload={() => setNotice(copy.notice(copy.download))}
              periodOptions={Object.values(copy.sopPeriods)}
              periodPlaceholder={copy.periodFilter}
            />
          </div>
        ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-64">
            <select
              aria-label={copy.typeFilter}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
            >
              <option value="">{copy.typeFilter}</option>
              {typeOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
          </div>

          <div className="relative w-full sm:w-64">
            <select
              aria-label={copy.periodFilter}
              value={periodFilter}
              onChange={(e) => setPeriodFilter(e.target.value)}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
            >
              <option value="">{copy.periodFilter}</option>
              {periodOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
          </div>

          <FilterTrigger
            fields={[
              { key: "type", label: copy.typeFilter, onChange: setTypeFilter, options: typeOptions, placeholder: copy.typeFilter, value: typeFilter },
              { key: "period", label: copy.periodFilter, onChange: setPeriodFilter, options: periodOptions, placeholder: copy.periodFilter, value: periodFilter },
            ]}
            onReset={() => {
              setTypeFilter("");
              setPeriodFilter("");
            }}
          />

          <DownloadButton
            label={copy.download}
            onDownload={() => setNotice(copy.notice(copy.download))}
            periodOptions={periodOptions}
            periodPlaceholder={copy.periodFilter}
          />
        </div>
        )}

        {/* Tabs */}
        <div className="border-b border-border-default">
          <nav aria-label="Tabs" className="flex gap-8">
            {(Object.keys(copy.tabs) as TabId[]).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab);
                    setNotice("");
                  }}
                  className={`relative whitespace-nowrap pb-3 text-sm font-medium transition-colors ${
                    isActive ? "text-text-primary" : "text-text-secondary hover:text-text-primary"
                  }`}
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

        {/* Tabel khusus tab Kepatuhan SOP */}
        {activeTab === "sopCompliance" ? (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[950px] table-fixed border-collapse text-left text-sm">
              <colgroup>
                <col className="w-[24%]" />
                <col className="w-[18%]" />
                <col className="w-[13%]" />
                <col className="w-[15%]" />
                <col className="w-[13%]" />
                <col className="w-[9%]" />
                <col className="w-[8%]" />
              </colgroup>
              <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                <tr>
                  <th className="p-3.5">{copy.sopTable.name}</th>
                  <th className="p-3.5">{copy.sopTable.department}</th>
                  <th className="p-3.5">{copy.sopTable.confirmed}</th>
                  <th className="p-3.5">{copy.sopTable.unconfirmed}</th>
                  <th className="p-3.5">{copy.sopTable.percentage}</th>
                  <th className="p-3.5">{copy.sopTable.format}</th>
                  <th className="p-3.5">{copy.sopTable.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {sopReportRows.map((row) => (
                  <tr key={row.name} className="hover:bg-surface-selected/50">
                    <td className="p-3.5 font-semibold text-text-primary">{row.name}</td>
                    <td className="p-3.5 text-text-secondary">{row.department}</td>
                    <td className="p-3.5 text-text-secondary">{row.confirmed}</td>
                    <td className="p-3.5 text-text-secondary">{row.unconfirmed}</td>
                    <td className="p-3.5 text-text-secondary">{row.percentage}</td>
                    <td className="p-3.5 font-medium text-emerald-600">{row.format}</td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => setNotice(copy.notice(copy.download))}
                        className="text-[#2563EB] hover:opacity-80"
                      >
                        {copy.download}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : activeTab === "assessmentPass" ? (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[1050px] table-fixed border-collapse text-left text-sm">
              <colgroup>
                <col className="w-[24%]" />
                <col className="w-[18%]" />
                <col className="w-[10%]" />
                <col className="w-[8%]" />
                <col className="w-[11%]" />
                <col className="w-[12%]" />
                <col className="w-[9%]" />
                <col className="w-[8%]" />
              </colgroup>
              <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                <tr>
                  <th className="p-3.5">{copy.assessmentTable.name}</th>
                  <th className="p-3.5">{copy.assessmentTable.assessment}</th>
                  <th className="p-3.5">{copy.assessmentTable.participants}</th>
                  <th className="p-3.5">{copy.assessmentTable.passed}</th>
                  <th className="p-3.5">{copy.assessmentTable.failed}</th>
                  <th className="p-3.5">{copy.assessmentTable.percentage}</th>
                  <th className="p-3.5">{copy.assessmentTable.format}</th>
                  <th className="p-3.5">{copy.assessmentTable.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {filteredAssessmentRows.map((row) => (
                  <tr key={row.name} className="hover:bg-surface-selected/50">
                    <td className="p-3.5 font-semibold text-text-primary">{row.name}</td>
                    <td className="p-3.5 text-text-secondary">{row.assessment}</td>
                    <td className="p-3.5 text-text-secondary">{row.participants}</td>
                    <td className="p-3.5 text-text-secondary">{row.passed}</td>
                    <td className="p-3.5 text-text-secondary">{row.failed}</td>
                    <td className="p-3.5 text-text-secondary">{row.percentage}</td>
                    <td className="p-3.5 font-medium text-emerald-600">{row.format}</td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => setNotice(copy.notice(copy.download))}
                        className="text-[#2563EB] hover:opacity-80"
                      >
                        {copy.download}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : activeTab === "competencyFulfilled" ? (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[1100px] table-fixed border-collapse text-left text-sm">
              <colgroup>
                <col className="w-[20%]" />
                <col className="w-[14%]" />
                <col className="w-[16%]" />
                <col className="w-[10%]" />
                <col className="w-[13%]" />
                <col className="w-[11%]" />
                <col className="w-[8%]" />
                <col className="w-[8%]" />
              </colgroup>
              <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                <tr>
                  <th className="p-3.5">{copy.competencyTable.name}</th>
                  <th className="p-3.5">{copy.competencyTable.job}</th>
                  <th className="p-3.5">{copy.competencyTable.competency}</th>
                  <th className="p-3.5">{copy.competencyTable.fulfilled}</th>
                  <th className="p-3.5">{copy.competencyTable.unfulfilled}</th>
                  <th className="p-3.5">{copy.competencyTable.percentage}</th>
                  <th className="p-3.5">{copy.competencyTable.format}</th>
                  <th className="p-3.5">{copy.competencyTable.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {filteredCompetencyRows.map((row) => (
                  <tr key={row.name} className="hover:bg-surface-selected/50">
                    <td className="p-3.5 font-semibold text-text-primary">{row.name}</td>
                    <td className="p-3.5 text-text-secondary">{row.job}</td>
                    <td className="p-3.5 text-text-secondary">{row.competency}</td>
                    <td className="p-3.5 text-text-secondary">{row.fulfilled}</td>
                    <td className="p-3.5 text-text-secondary">{row.unfulfilled}</td>
                    <td className="p-3.5 text-text-secondary">{row.percentage}</td>
                    <td className="p-3.5 font-medium text-emerald-600">{row.format}</td>
                    <td className="p-3.5">
                      <button
                        type="button"
                        onClick={() => setNotice(copy.notice(copy.download))}
                        className="text-[#2563EB] hover:opacity-80"
                      >
                        {copy.download}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
        <div className="overflow-x-auto border-y border-border-default">
          <table className="w-full min-w-[800px] table-fixed border-collapse text-left text-sm">
            <colgroup>
              <col className="w-[36%]" />
              <col className="w-[18%]" />
              <col className="w-[17%]" />
              <col className="w-[14%]" />
              <col className="w-[15%]" />
            </colgroup>
            <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
              <tr>
                <th className="p-3.5">{copy.table.name}</th>
                <th className="p-3.5">{copy.table.type}</th>
                <th className="p-3.5">{copy.table.created}</th>
                <th className="p-3.5">{copy.table.format}</th>
                <th className="p-3.5">{copy.table.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {rows.map((row) => (
                <tr key={row.name} className="hover:bg-surface-selected/50">
                  <td className="p-3.5 text-text-primary">{row.name}</td>
                  <td className="p-3.5 text-text-secondary">{row.type}</td>
                  <td className="p-3.5 text-text-secondary">{row.created}</td>
                  {/* Format mengikuti warna desain: XLSX hijau, PDF merah (keputusan user) */}
                  <td
                    className={`p-3.5 font-medium ${
                      row.format === "XLSX" ? "text-emerald-600" : "text-red-600"
                    }`}
                  >
                    {row.format}
                  </td>
                  <td className="p-3.5">
                    <button
                      type="button"
                      onClick={() => setNotice(copy.notice(copy.download))}
                      className="text-[#2563EB] hover:opacity-80"
                    >
                      {copy.download}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        )}

        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
