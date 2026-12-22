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
    pageTitle: "Kepatuhan SOP",
    subtitle: "Status konfirmasi SOP dan pengingat untuk karyawan.",
    sopFilter: "SOP",
    statusFilter: "Status",
    table: {
      name: "Nama",
      code: "Kode SOP",
      version: "Versi",
      confirmation: "Konfirmasi",
      due: "Tenggat",
      action: "Aksi",
    },
    statuses: {
      confirmed: "Dikonfirmasi",
      notConfirmed: "Belum konfirmasi",
      overdue: "Lewat tenggat",
    },
    remind: "Ingatkan",
    remindNotice: (name: string) => `Pengingat untuk "${name}" belum terhubung ke backend.`,
    close: "Tutup",
  },
  en: {
    pageTitle: "SOP Compliance",
    subtitle: "SOP confirmation status and reminders for employees.",
    sopFilter: "SOP",
    statusFilter: "Status",
    table: {
      name: "Name",
      code: "SOP code",
      version: "Version",
      confirmation: "Confirmation",
      due: "Due date",
      action: "Action",
    },
    statuses: {
      confirmed: "Confirmed",
      notConfirmed: "Not confirmed",
      overdue: "Past due",
    },
    remind: "Remind",
    remindNotice: (name: string) => `Reminder for "${name}" is not connected to backend yet.`,
    close: "Close",
  },
} as const;

const rows = [
  { name: "Ayu Pratiwi", code: "SOP-K3-01", version: "2.1", status: "confirmed", due: "12 Des 2026" },
  { name: "Bagas Ramadhan", code: "SOP-KEU-02", version: "1.3", status: "notConfirmed", due: "14 Des 2026" },
  { name: "Citra Maharani", code: "SOP-SDM-03", version: "2.0", status: "confirmed", due: "15 Des 2026" },
  { name: "Dimas Saputra", code: "SOP-TI-04", version: "3.2", status: "overdue", due: "08 Des 2026" },
  { name: "Nabila Putri", code: "SOP-LYN-05", version: "1.1", status: "notConfirmed", due: "16 Des 2026" },
] as const;

const sopOptions = [...new Set(rows.map((row) => row.code))];

const statusStyles: Record<string, string> = {
  confirmed: "bg-emerald-50 text-emerald-700",
  notConfirmed: "bg-amber-50 text-amber-600",
  overdue: "bg-red-50 text-red-700",
};

export default function HrSopCompliancePage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [sopFilter, setSopFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [notice, setNotice] = useState("");

  const filteredRows = rows.filter(
    (row) =>
      (!sopFilter || row.code === sopFilter) && (!statusFilter || row.status === statusFilter),
  );

  return (
    <HrShell
      activePage="sop"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

        {/* Filter: SOP, Status */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative w-full sm:w-56">
            <select
              aria-label={copy.sopFilter}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
              onChange={(event) => setSopFilter(event.target.value)}
              value={sopFilter}
            >
              <option value="">{copy.sopFilter}</option>
              {sopOptions.map((sop) => (
                <option key={sop} value={sop}>
                  {sop}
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
              aria-label={copy.statusFilter}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
              onChange={(event) => setStatusFilter(event.target.value)}
              value={statusFilter}
            >
              <option value="">{copy.statusFilter}</option>
              <option value="confirmed">{copy.statuses.confirmed}</option>
              <option value="notConfirmed">{copy.statuses.notConfirmed}</option>
              <option value="overdue">{copy.statuses.overdue}</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary"
            />
          </div>

          <FilterTrigger
            fields={[
              { key: "sop", label: copy.sopFilter, onChange: setSopFilter, options: sopOptions, placeholder: copy.sopFilter, value: sopFilter },
              {
                key: "status",
                label: copy.statusFilter,
                onChange: setStatusFilter,
                options: [
                  { label: copy.statuses.confirmed, value: "confirmed" },
                  { label: copy.statuses.notConfirmed, value: "notConfirmed" },
                  { label: copy.statuses.overdue, value: "overdue" },
                ],
                placeholder: copy.statusFilter,
                value: statusFilter,
              },
            ]}
            onReset={() => {
              setSopFilter("");
              setStatusFilter("");
            }}
          />
        </div>

        {/* Tabel kepatuhan SOP */}
        {filteredRows.length === 0 ? (
          <EmptyState />
        ) : (
        <div className="overflow-x-auto border-y border-border-default">
          <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
            <colgroup>
              <col className="w-[20%]" />
              <col className="w-[18%]" />
              <col className="w-[10%]" />
              <col className="w-[22%]" />
              <col className="w-[16%]" />
              <col className="w-[14%]" />
            </colgroup>
            <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-primary">
              <tr>
                <th className="p-3.5">{copy.table.name}</th>
                <th className="p-3.5">{copy.table.code}</th>
                <th className="p-3.5">{copy.table.version}</th>
                <th className="p-3.5">{copy.table.confirmation}</th>
                <th className="p-3.5">{copy.table.due}</th>
                <th className="p-3.5">{copy.table.action}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-default">
              {filteredRows.map((row) => (
                <tr className="hover:bg-surface-selected/50" key={row.code}>
                  <td className="truncate p-3.5 font-medium text-text-primary">{row.name}</td>
                  <td className="truncate p-3.5 text-text-secondary">{row.code}</td>
                  <td className="p-3.5 text-text-secondary">{row.version}</td>
                  <td className="p-3.5">
                    <span
                      className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${statusStyles[row.status]}`}
                    >
                      {copy.statuses[row.status as keyof typeof copy.statuses]}
                    </span>
                  </td>
                  <td className="truncate p-3.5 text-text-secondary">{row.due}</td>
                  <td className="p-3.5">
                    <button
                      className="text-[#2563EB] hover:opacity-80"
                      onClick={() => setNotice(copy.remindNotice(row.name))}
                      type="button"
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

        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </HrShell>
  );
}
