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
    pageTitle: "Hasil Evaluasi Praktik",
    subtitle: "Hasil penilaian praktik yang sudah dipublikasikan.",
    employeeFilter: "Karyawan",
    assessorFilter: "Penilai",
    table: {
      employee: "Karyawan",
      competency: "Kompetensi",
      assessor: "Penilai",
      score: "Skor",
      date: "Tanggal",
      status: "Status",
      action: "Aksi",
    },
    status: "Dipublikasikan",
    view: "Lihat",
    viewNotice: (name: string) =>
      `Hasil evaluasi praktik "${name}" belum terhubung ke backend.`,
    close: "Tutup",
  },
  en: {
    pageTitle: "Practical Evaluation Results",
    subtitle: "Published practical assessment results.",
    employeeFilter: "Employee",
    assessorFilter: "Assessor",
    table: {
      employee: "Employee",
      competency: "Competency",
      assessor: "Assessor",
      score: "Score",
      date: "Date",
      status: "Status",
      action: "Action",
    },
    status: "Published",
    view: "View",
    viewNotice: (name: string) =>
      `Practical evaluation result "${name}" is not connected to backend yet.`,
    close: "Close",
  },
} as const;

const rows = [
  { employee: "Ayu Pratiwi", competency: "Keselamatan kerja", assessor: "Rina Wibowo", score: 92, date: "04 Des 2026" },
  { employee: "Bagas Ramadhan", competency: "Analisis data", assessor: "Dewi Lestari", score: 78, date: "05 Des 2026" },
  { employee: "Citra Maharani", competency: "Kepatuhan SOP", assessor: "Rina Wibowo", score: 88, date: "06 Des 2026" },
  { employee: "Dimas Saputra", competency: "Kepatuhan SOP", assessor: "Fajar Nugroho", score: 84, date: "07 Des 2026" },
  { employee: "Nabila Putri", competency: "Komunikasi pelanggan", assessor: "Maya Sari", score: 90, date: "08 Des 2026" },
] as const;

const employeeOptions = [...new Set(rows.map((row) => row.employee))];
const assessorOptions = [...new Set(rows.map((row) => row.assessor))];

export default function HrPracticalEvaluationsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [employeeFilter, setEmployeeFilter] = useState("");
  const [assessorFilter, setAssessorFilter] = useState("");
  const [notice, setNotice] = useState("");

  const filteredRows = rows.filter(
    (row) =>
      (!employeeFilter || row.employee === employeeFilter) &&
      (!assessorFilter || row.assessor === assessorFilter),
  );

  return (
    <HrShell
      activePage="evaluations"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

        {/* Filter: Karyawan, Penilai */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative w-full sm:w-56">
            <select
              aria-label={copy.employeeFilter}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
              onChange={(event) => setEmployeeFilter(event.target.value)}
              value={employeeFilter}
            >
              <option value="">{copy.employeeFilter}</option>
              {employeeOptions.map((employee) => (
                <option key={employee} value={employee}>
                  {employee}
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
              aria-label={copy.assessorFilter}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
              onChange={(event) => setAssessorFilter(event.target.value)}
              value={assessorFilter}
            >
              <option value="">{copy.assessorFilter}</option>
              {assessorOptions.map((assessor) => (
                <option key={assessor} value={assessor}>
                  {assessor}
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
              { key: "employee", label: copy.employeeFilter, onChange: setEmployeeFilter, options: employeeOptions, placeholder: copy.employeeFilter, value: employeeFilter },
              { key: "assessor", label: copy.assessorFilter, onChange: setAssessorFilter, options: assessorOptions, placeholder: copy.assessorFilter, value: assessorFilter },
            ]}
            onReset={() => {
              setEmployeeFilter("");
              setAssessorFilter("");
            }}
          />
        </div>

        {/* Tabel hasil evaluasi praktik */}
        {filteredRows.length === 0 ? (
          <EmptyState />
        ) : (
        <div className="overflow-x-auto border-y border-border-default">
          <table className="w-full min-w-[950px] table-fixed border-collapse text-left text-sm">
            <colgroup>
              <col className="w-[16%]" />
              <col className="w-[17%]" />
              <col className="w-[16%]" />
              <col className="w-[9%]" />
              <col className="w-[15%]" />
              <col className="w-[15%]" />
              <col className="w-[12%]" />
            </colgroup>
            <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-primary">
              <tr>
                <th className="p-3.5">{copy.table.employee}</th>
                <th className="p-3.5">{copy.table.competency}</th>
                <th className="p-3.5">{copy.table.assessor}</th>
                <th className="p-3.5">{copy.table.score}</th>
                <th className="p-3.5">{copy.table.date}</th>
                <th className="p-3.5">{copy.table.status}</th>
                <th className="p-3.5">{copy.table.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {filteredRows.map((row) => (
                <tr className="hover:bg-surface-selected/50" key={`${row.employee}-${row.competency}`}>
                  <td className="truncate p-3.5 font-medium text-text-primary">{row.employee}</td>
                  <td className="truncate p-3.5 text-text-secondary">{row.competency}</td>
                  <td className="truncate p-3.5 text-text-secondary">{row.assessor}</td>
                  <td className="p-3.5 text-text-primary">{row.score}</td>
                  <td className="truncate p-3.5 text-text-secondary">{row.date}</td>
                  <td className="p-3.5">
                    <span className="inline-flex rounded-full bg-[#F3F4F6] px-2.5 py-0.5 text-xs font-medium text-[#374151]">
                      {copy.status}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <button
                      className="text-[#2563EB] hover:opacity-80"
                      onClick={() => setNotice(copy.viewNotice(row.employee))}
                      type="button"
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

        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </HrShell>
  );
}
