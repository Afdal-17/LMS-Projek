"use client";

import { useMemo, useState } from "react";
import { ManagerShell } from "@/components/manager/manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";

type SopStatus = "confirmed" | "pending" | "overdue";
type SopCode = "SOP-HSE-014" | "SOP-OPS-003" | "SOP-QA-007";
type SopFilter = "all" | SopCode;
type StatusFilter = "all" | SopStatus;

type SopRecord = {
  name: string;
  code: SopCode;
  version: string;
  status: SopStatus;
  dueDate: string;
};

const records: SopRecord[] = [
  {
    name: "Andi Pratama",
    code: "SOP-HSE-014",
    version: "3.2",
    status: "confirmed",
    dueDate: "10 Des 2026",
  },
  {
    name: "Budi Santoso",
    code: "SOP-OPS-003",
    version: "2.1",
    status: "pending",
    dueDate: "12 Des 2026",
  },
  {
    name: "Citra Lestari",
    code: "SOP-QA-007",
    version: "1.4",
    status: "overdue",
    dueDate: "04 Des 2026",
  },
  {
    name: "Dewi Anggraini",
    code: "SOP-HSE-014",
    version: "3.2",
    status: "confirmed",
    dueDate: "10 Des 2026",
  },
  {
    name: "Eko Saputra",
    code: "SOP-OPS-003",
    version: "2.1",
    status: "pending",
    dueDate: "12 Des 2026",
  },
];

const translations = {
  id: {
    pageTitle: "Kepatuhan SOP",
    subtitle: "Status konfirmasi SOP anggota tim.",
    allSops: "Semua SOP",
    statusFilter: "Semua status",
    statuses: {
      confirmed: "Sudah",
      pending: "Belum",
      overdue: "Terlambat",
    },
    name: "Nama",
    code: "Kode SOP",
    version: "Versi",
    confirmation: "Konfirmasi",
    dueDate: "Tenggat",
    action: "Aksi",
    remind: "Ingatkan",
    reminderUnavailable:
      "Pengingat untuk anggota tim belum dikirim karena layanan notifikasi belum terhubung.",
    closeNotice: "Tutup pemberitahuan",
    close: "Tutup",
    noResults: "Tidak ada konfirmasi SOP yang sesuai dengan filter.",
  },
  en: {
    pageTitle: "SOP Compliance",
    subtitle: "SOP confirmation status for your team.",
    allSops: "All SOPs",
    statusFilter: "All statuses",
    statuses: {
      confirmed: "Confirmed",
      pending: "Pending",
      overdue: "Overdue",
    },
    name: "Name",
    code: "SOP code",
    version: "Version",
    confirmation: "Confirmation",
    dueDate: "Due date",
    action: "Action",
    remind: "Remind",
    reminderUnavailable:
      "No reminder was sent because the notification service is not connected yet.",
    closeNotice: "Close notification",
    close: "Close",
    noResults: "No SOP confirmations match these filters.",
  },
} as const;

function StatusChip({
  label,
  status,
}: {
  label: string;
  status: SopStatus;
}) {
  const style = {
    confirmed: "bg-[#DCFCE7] text-[#15803D]",
    pending: "bg-[#F3F4F6] text-text-secondary",
    overdue: "bg-[#FEE2E2] text-[#B91C1C]",
  }[status];

  return (
    <span
      className={`inline-flex min-w-[76px] justify-center rounded-sm px-2 py-1 text-xs leading-[18px] ${style}`}
    >
      {label}
    </span>
  );
}

export default function SopCompliancePage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [sopFilter, setSopFilter] = useState<SopFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [notice, setNotice] = useState("");
  const copy = translations[locale];

  const filteredRecords = useMemo(
    () =>
      records.filter((record) => {
        const matchesSop = sopFilter === "all" || record.code === sopFilter;
        const matchesStatus =
          statusFilter === "all" || record.status === statusFilter;
        return matchesSop && matchesStatus;
      }),
    [sopFilter, statusFilter],
  );

  return (
    <ManagerShell
      activePage="sop"
      locale={locale}
      onLocaleChange={(nextLocale) => {
        setLocale(nextLocale);
        setNotice("");
      }}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <div className="mt-6 flex flex-wrap gap-4">
        <label className="flex h-10 w-full max-w-[208px] items-center border border-border-default px-3 text-sm text-text-primary">
          <span className="sr-only">{copy.allSops}</span>
          <select
            className="w-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onChange={(event) =>
              setSopFilter(event.target.value as SopFilter)
            }
            value={sopFilter}
          >
            <option value="all">{copy.allSops}</option>
            <option value="SOP-HSE-014">SOP-HSE-014</option>
            <option value="SOP-OPS-003">SOP-OPS-003</option>
            <option value="SOP-QA-007">SOP-QA-007</option>
          </select>
        </label>

        <label className="flex h-10 w-full max-w-[208px] items-center border border-border-default px-3 text-sm text-text-primary">
          <span className="sr-only">{copy.statusFilter}</span>
          <select
            className="w-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            value={statusFilter}
          >
            <option value="all">{copy.statusFilter}</option>
            <option value="confirmed">{copy.statuses.confirmed}</option>
            <option value="pending">{copy.statuses.pending}</option>
            <option value="overdue">{copy.statuses.overdue}</option>
          </select>
        </label>
        <FilterTrigger
          fields={[
            {
              key: "sop",
              label: copy.allSops,
              onChange: (value) => setSopFilter(value as SopFilter),
              options: [
                { value: "all", label: copy.allSops },
                "SOP-HSE-014",
                "SOP-OPS-003",
                "SOP-QA-007",
              ],
              placeholder: copy.allSops,
              value: sopFilter,
            },
            {
              key: "status",
              label: copy.statusFilter,
              onChange: (value) => setStatusFilter(value as StatusFilter),
              options: [
                { value: "all", label: copy.statusFilter },
                { value: "confirmed", label: copy.statuses.confirmed },
                { value: "pending", label: copy.statuses.pending },
                { value: "overdue", label: copy.statuses.overdue },
              ],
              placeholder: copy.statusFilter,
              value: statusFilter,
            },
          ]}
          onReset={() => {
            setSopFilter("all");
            setStatusFilter("all");
          }}
        />
      </div>

      {filteredRecords.length > 0 ? (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[820px] table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[23%]" />
              <col className="w-[17%]" />
              <col className="w-[11%]" />
              <col className="w-[18%]" />
              <col className="w-[18%]" />
              <col className="w-[13%]" />
            </colgroup>
            <thead>
              <tr className="h-12 border-b border-border-default bg-[#F3F4F6] text-sm font-medium text-text-primary">
                <th className="px-3 font-medium">{copy.name}</th>
                <th className="px-3 font-medium">{copy.code}</th>
                <th className="px-3 font-medium">{copy.version}</th>
                <th className="px-3 font-medium">{copy.confirmation}</th>
                <th className="px-3 font-medium">{copy.dueDate}</th>
                <th className="px-3 font-medium">{copy.action}</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr
                  className="h-16 border-b border-border-default text-sm text-text-primary"
                  key={`${record.name}-${record.code}`}
                >
                  <th className="px-3 text-left font-medium">{record.name}</th>
                  <td className="px-3 whitespace-nowrap">{record.code}</td>
                  <td className="px-3">{record.version}</td>
                  <td className="px-3">
                    <StatusChip
                      label={copy.statuses[record.status]}
                      status={record.status}
                    />
                  </td>
                  <td className="px-3 whitespace-nowrap text-text-secondary">
                    {record.dueDate}
                  </td>
                  <td className="px-3">
                    <button
                      className="text-sm text-action-link hover:underline"
                      onClick={() => setNotice(copy.reminderUnavailable)}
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
      ) : (
        <EmptyState message={copy.noResults} />
      )}

      {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
    </ManagerShell>
  );
}
