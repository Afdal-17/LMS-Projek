"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { HrShell } from "./hr-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { ExportPanel } from "@/components/ui/export-panel";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";

const translations = {
  id: {
    pageTitle: "Laporan",
    subtitle: "Unduh laporan penyelesaian dan kepatuhan perusahaan.",
    typeFilter: "Jenis laporan",
    periodFilter: "Periode",
    download: "Unduh",
    summary: {
      mandatory: "Penyelesaian wajib",
      sop: "Kepatuhan SOP",
      assessment: "Asesmen lulus",
      evaluation: "Evaluasi selesai",
    },
    table: {
      name: "Nama laporan",
      type: "Jenis",
      created: "Dibuat",
      format: "Format",
      action: "Aksi",
    },
    types: {
      completion: "Penyelesaian",
      sop: "Kepatuhan SOP",
      assessment: "Asesmen",
      evaluation: "Evaluasi praktik",
    },
    downloadNotice: "Aksi \"Unduh\" belum terhubung ke backend.",
    rowDownloadNotice: (name: string) => `Unduh laporan "${name}" belum terhubung ke backend.`,
    close: "Tutup",
  },
  en: {
    pageTitle: "Reports",
    subtitle: "Download company completion and compliance reports.",
    typeFilter: "Report type",
    periodFilter: "Period",
    download: "Download",
    summary: {
      mandatory: "Mandatory completion",
      sop: "SOP compliance",
      assessment: "Assessment pass rate",
      evaluation: "Evaluation completion",
    },
    table: {
      name: "Report name",
      type: "Type",
      created: "Created",
      format: "Format",
      action: "Action",
    },
    types: {
      completion: "Completion",
      sop: "SOP compliance",
      assessment: "Assessment",
      evaluation: "Practical evaluation",
    },
    downloadNotice: "Action \"Download\" is not connected to backend yet.",
    rowDownloadNotice: (name: string) =>
      `Download report "${name}" is not connected to backend yet.`,
    close: "Close",
  },
} as const;

const rows = [
  { name: "Penyelesaian Pelatihan Wajib", type: "completion", created: "09 Des 2026", format: "PDF" },
  { name: "Kepatuhan SOP Operasional", type: "sop", created: "09 Des 2026", format: "XLSX" },
  { name: "Kelulusan Asesmen Karyawan", type: "assessment", created: "08 Des 2026", format: "XLSX" },
  { name: "Penyelesaian Evaluasi Praktik", type: "evaluation", created: "08 Des 2026", format: "PDF" },
  { name: "Rekap Pelatihan Bulanan", type: "completion", created: "01 Des 2026", format: "PDF" },
] as const;

const typeOptions = [...new Set(rows.map((row) => row.type))];
const periodOptions = [...new Set(rows.map((row) => row.created.split(" ").slice(1).join(" ")))];

export default function HrReportsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [typeFilter, setTypeFilter] = useState("");
  const [periodFilter, setPeriodFilter] = useState("");
  const [notice, setNotice] = useState("");
  const [exportOpen, setExportOpen] = useState(false);

  const filteredRows = rows.filter(
    (row) =>
      (!typeFilter || row.type === typeFilter) &&
      (!periodFilter || row.created.split(" ").slice(1).join(" ") === periodFilter),
  );

  const summary = [
    { label: copy.summary.mandatory, value: "92%" },
    { label: copy.summary.sop, value: "96%" },
    { label: copy.summary.assessment, value: "88%" },
    { label: copy.summary.evaluation, value: "85%" },
  ];

  return (
    <HrShell
      activePage="reports"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

        {/* Filter: Jenis laporan, Periode, tombol Unduh */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-56">
            <select
              aria-label={copy.typeFilter}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
              onChange={(event) => setTypeFilter(event.target.value)}
              value={typeFilter}
            >
              <option value="">{copy.typeFilter}</option>
              {typeOptions.map((type) => (
                <option key={type} value={type}>
                  {copy.types[type as keyof typeof copy.types]}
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
              {
                key: "type",
                label: copy.typeFilter,
                onChange: setTypeFilter,
                options: typeOptions.map((type) => ({ label: copy.types[type as keyof typeof copy.types], value: type })),
                placeholder: copy.typeFilter,
                value: typeFilter,
              },
              { key: "period", label: copy.periodFilter, onChange: setPeriodFilter, options: periodOptions, placeholder: copy.periodFilter, value: periodFilter },
            ]}
            onReset={() => {
              setTypeFilter("");
              setPeriodFilter("");
            }}
          />

          <div className="relative">
            <button
              className="h-10 rounded-sm bg-brand-navy px-5 text-sm font-semibold text-white hover:opacity-90"
              onClick={() => setExportOpen((open) => !open)}
              type="button"
            >
              {copy.download}
            </button>
            {exportOpen && (
              <>
                <div
                  aria-hidden="true"
                  className="fixed inset-0 z-20"
                  onClick={() => setExportOpen(false)}
                />
                <div className="absolute left-0 top-full z-30 mt-2">
                  <ExportPanel
                    onDownload={() => {
                      setExportOpen(false);
                      setNotice(copy.downloadNotice);
                    }}
                    onCancel={() => setExportOpen(false)}
                    periodOptions={periodOptions}
                    periodPlaceholder={copy.periodFilter}
                  />
                </div>
              </>
            )}
          </div>
        </div>

        {/* Strip ringkasan angka (netral, sesuai aturan khusus Laporan) */}
        <div className="grid grid-cols-2 gap-6 border-b border-border-default pb-6 lg:grid-cols-4">
          {summary.map((item) => (
            <div key={item.label}>
              <p className="text-xs text-text-secondary">{item.label}</p>
              <p className="mt-1 text-3xl font-semibold tracking-tight text-text-primary">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {/* Tabel laporan */}
        {filteredRows.length === 0 ? (
          <EmptyState />
        ) : (
        <div className="overflow-x-auto border-y border-border-default">
          <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
            <colgroup>
              <col className="w-[34%]" />
              <col className="w-[20%]" />
              <col className="w-[18%]" />
              <col className="w-[16%]" />
              <col className="w-[12%]" />
            </colgroup>
            <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
              <tr>
                <th className="p-3.5">{copy.table.name}</th>
                <th className="p-3.5">{copy.table.type}</th>
                <th className="p-3.5">{copy.table.created}</th>
                <th className="p-3.5">{copy.table.format}</th>
                <th className="p-3.5">{copy.table.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {filteredRows.map((row) => (
                <tr className="hover:bg-surface-selected/50" key={row.name}>
                  <td className="truncate p-3.5 font-medium text-text-primary">{row.name}</td>
                  <td className="truncate p-3.5 text-text-secondary">
                    {copy.types[row.type as keyof typeof copy.types]}
                  </td>
                  <td className="truncate p-3.5 text-text-secondary">{row.created}</td>
                  <td className="p-3.5 text-[#6B7280]">{row.format}</td>
                  <td className="p-3.5">
                    <button
                      className="text-[#2563EB] hover:opacity-80"
                      onClick={() => setNotice(copy.rowDownloadNotice(row.name))}
                      type="button"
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
    </HrShell>
  );
}
