"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { HrShell } from "./hr-shell";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { EmptyState } from "@/components/ui/empty-error-state";
import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    pageTitle: "Hasil Asesmen",
    subtitle: "Nilai dan percobaan asesmen seluruh karyawan.",
    summary: {
      passed: "Lulus",
      failed: "Tidak lulus",
      average: "Rata-rata nilai",
    },
    assessmentFilter: "Asesmen",
    periodFilter: "Periode",
    table: {
      name: "Nama",
      assessment: "Asesmen",
      attempt: "Percobaan",
      score: "Nilai",
      result: "Hasil",
      date: "Tanggal",
    },
    statuses: {
      pass: "Lulus",
      fail: "Tidak lulus",
    },
  },
  en: {
    pageTitle: "Assessment Results",
    subtitle: "Scores and attempts of all employees' assessments.",
    summary: {
      passed: "Passed",
      failed: "Failed",
      average: "Average score",
    },
    assessmentFilter: "Assessment",
    periodFilter: "Period",
    table: {
      name: "Name",
      assessment: "Assessment",
      attempt: "Attempt",
      score: "Score",
      result: "Result",
      date: "Date",
    },
    statuses: {
      pass: "Passed",
      fail: "Failed",
    },
  },
} as const;

const rows = [
  { name: "Ayu Pratiwi", assessment: "Keselamatan Kerja Dasar", attempt: 1, score: 86, result: "pass", date: "05 Des 2026" },
  { name: "Bagas Ramadhan", assessment: "Dasar Analisis Keuangan", attempt: 2, score: 74, result: "fail", date: "06 Des 2026" },
  { name: "Citra Maharani", assessment: "Prosedur Orientasi", attempt: 1, score: 92, result: "pass", date: "06 Des 2026" },
  { name: "Dimas Saputra", assessment: "Perlindungan Data Pribadi", attempt: 2, score: 68, result: "fail", date: "07 Des 2026" },
  { name: "Nabila Putri", assessment: "Komunikasi Pelanggan", attempt: 1, score: 80, result: "pass", date: "08 Des 2026" },
] as const;

const assessmentOptions = [...new Set(rows.map((row) => row.assessment))];
const periodOptions = [...new Set(rows.map((row) => row.date.split(" ").slice(1).join(" ")))];

const statusStyles: Record<string, string> = {
  pass: "bg-emerald-50 text-emerald-700",
  fail: "bg-red-50 text-red-700",
};

export default function HrAssessmentResultsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [assessmentFilter, setAssessmentFilter] = useState("");
  const [periodFilter, setPeriodFilter] = useState("");

  const filteredRows = rows.filter(
    (row) =>
      (!assessmentFilter || row.assessment === assessmentFilter) &&
      (!periodFilter || row.date.split(" ").slice(1).join(" ") === periodFilter),
  );

  const passedCount = filteredRows.filter((row) => row.result === "pass").length;
  const failedCount = filteredRows.length - passedCount;
  const averageScore = filteredRows.length
    ? Math.round(
        filteredRows.reduce((sum, row) => sum + row.score, 0) / filteredRows.length,
      )
    : 0;

  const summary = [
    { label: copy.summary.passed, value: passedCount },
    { label: copy.summary.failed, value: failedCount },
    { label: copy.summary.average, value: averageScore },
  ];

  return (
    <HrShell
      activePage="assessments"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

        {/* Strip ringkasan: Lulus, Tidak lulus, Rata-rata nilai */}
        <div className="flex flex-wrap gap-x-8 gap-y-2 rounded-md bg-[#F9FAFB] px-4 py-3">
          {summary.map((item) => (
            <div className="flex items-baseline gap-2" key={item.label}>
              <span className="text-sm text-text-secondary">{item.label}</span>
              <span className="text-base font-semibold text-text-primary">{item.value}</span>
            </div>
          ))}
        </div>

        {/* Filter: Asesmen, Periode */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative w-full sm:w-56">
            <select
              aria-label={copy.assessmentFilter}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
              onChange={(event) => setAssessmentFilter(event.target.value)}
              value={assessmentFilter}
            >
              <option value="">{copy.assessmentFilter}</option>
              {assessmentOptions.map((assessment) => (
                <option key={assessment} value={assessment}>
                  {assessment}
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
              aria-label={copy.periodFilter}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
              onChange={(event) => setPeriodFilter(event.target.value)}
              value={periodFilter}
            >
              <option value="">{copy.periodFilter}</option>
              {periodOptions.map((period) => (
                <option key={period} value={period}>
                  {period}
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
              { key: "assessment", label: copy.assessmentFilter, onChange: setAssessmentFilter, options: assessmentOptions, placeholder: copy.assessmentFilter, value: assessmentFilter },
              { key: "period", label: copy.periodFilter, onChange: setPeriodFilter, options: periodOptions, placeholder: copy.periodFilter, value: periodFilter },
            ]}
            onReset={() => {
              setAssessmentFilter("");
              setPeriodFilter("");
            }}
          />
        </div>

        {/* Tabel hasil asesmen */}
        {filteredRows.length === 0 ? (
          <EmptyState />
        ) : (
        <div className="overflow-x-auto border-y border-border-default">
          <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
            <colgroup>
              <col className="w-[18%]" />
              <col className="w-[26%]" />
              <col className="w-[11%]" />
              <col className="w-[11%]" />
              <col className="w-[16%]" />
              <col className="w-[18%]" />
            </colgroup>
            <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-primary">
              <tr>
                <th className="p-3.5">{copy.table.name}</th>
                <th className="p-3.5">{copy.table.assessment}</th>
                <th className="p-3.5 text-center">{copy.table.attempt}</th>
                <th className="p-3.5 text-center">{copy.table.score}</th>
                <th className="p-3.5">{copy.table.result}</th>
                <th className="p-3.5">{copy.table.date}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {filteredRows.map((row) => (
                <tr className="hover:bg-surface-selected/50" key={`${row.name}-${row.assessment}`}>
                  <td className="truncate p-3.5 font-medium text-text-primary">{row.name}</td>
                  <td className="truncate p-3.5 text-text-secondary">{row.assessment}</td>
                  <td className="p-3.5 text-center text-text-secondary">{row.attempt}</td>
                  <td className="p-3.5 text-center text-text-secondary">{row.score}</td>
                  <td className="p-3.5">
                    <span
                      className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${statusStyles[row.result]}`}
                    >
                      {copy.statuses[row.result as keyof typeof copy.statuses]}
                    </span>
                  </td>
                  <td className="truncate p-3.5 text-text-secondary">{row.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        )}
      </div>
    </HrShell>
  );
}
