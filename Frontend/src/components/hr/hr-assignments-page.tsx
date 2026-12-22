"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { HrShell } from "./hr-shell";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { EmployeePicker } from "@/components/ui/employee-picker";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";
import { useEmployeeLocale } from "@/lib/employee-locale";

const translations = {
  id: {
    pageTitle: "Penugasan Pelatihan",
    subtitles: {
      active: "Tugaskan pelatihan ke karyawan dan pantau tenggatnya.",
      done: "Riwayat pelatihan yang sudah diselesaikan karyawan.",
    },
    tabs: {
      active: "Aktif",
      done: "Selesai",
    },
    programFilter: "Nama Program",
    jobFilter: "Jabatan",
    activeTable: {
      employee: "Karyawan",
      program: "Program",
      assigned: "Ditugaskan",
      due: "Tenggat",
      progress: "Progres",
      status: "Status",
      action: "Aksi",
    },
    doneTable: {
      employee: "Karyawan",
      program: "Program",
      assigned: "Ditugaskan",
      completed: "Selesai pada",
      score: "Nilai",
      status: "Status",
      action: "Aksi",
    },
    statuses: {
      ongoing: "Berlangsung",
      notStarted: "Belum mulai",
      late: "Terlambat",
      done: "Selesai",
    },
    remind: "Ingatkan",
    view: "Lihat",
    remindNotice: (name: string) => `Pengingat untuk "${name}" belum terhubung ke backend.`,
    viewNotice: (name: string) => `Detail penugasan "${name}" belum terhubung ke backend.`,
    assignButton: "+ Tambah Penugasan",
    pickerAssigned: (count: number) => `Berhasil menugaskan ${count} karyawan.`,
    close: "Tutup",
  },
  en: {
    pageTitle: "Training Assignments",
    subtitles: {
      active: "Assign training to employees and track their deadlines.",
      done: "Training history completed by employees.",
    },
    tabs: {
      active: "Active",
      done: "Completed",
    },
    programFilter: "Program name",
    jobFilter: "Job title",
    activeTable: {
      employee: "Employee",
      program: "Program",
      assigned: "Assigned",
      due: "Due date",
      progress: "Progress",
      status: "Status",
      action: "Action",
    },
    doneTable: {
      employee: "Employee",
      program: "Program",
      assigned: "Assigned",
      completed: "Completed on",
      score: "Score",
      status: "Status",
      action: "Action",
    },
    statuses: {
      ongoing: "In progress",
      notStarted: "Not started",
      late: "Late",
      done: "Completed",
    },
    remind: "Remind",
    view: "View",
    remindNotice: (name: string) => `Reminder for "${name}" is not connected to backend yet.`,
    viewNotice: (name: string) => `Assignment detail "${name}" is not connected to backend yet.`,
    assignButton: "+ Add Assignment",
    pickerAssigned: (count: number) => `Successfully assigned ${count} employees.`,
    close: "Close",
  },
} as const;

const activeAssignments = [
  { employee: "Ayu Pratiwi", job: "Staf Operasional", program: "Keselamatan Kerja Dasar", assigned: "01 Des 2026", due: "12 Des 2026", progress: 75, status: "ongoing" },
  { employee: "Bagas Ramadhan", job: "Analis Keuangan", program: "Dasar Analisis Keuangan", assigned: "02 Des 2026", due: "16 Des 2026", progress: 33, status: "ongoing" },
  { employee: "Citra Maharani", job: "Staf SDM", program: "Orientasi Karyawan Baru", assigned: "03 Des 2026", due: "17 Des 2026", progress: 0, status: "notStarted" },
  { employee: "Dimas Saputra", job: "Analis Sistem", program: "Perlindungan Data Pribadi", assigned: "25 Nov 2026", due: "08 Des 2026", progress: 67, status: "late" },
  { employee: "Nabila Putri", job: "Staf Layanan", program: "Komunikasi Pelanggan", assigned: "04 Des 2026", due: "18 Des 2026", progress: 25, status: "ongoing" },
] as const;

const doneAssignments = [
  { employee: "Ayu Pratiwi", job: "Staf Operasional", program: "Orientasi Karyawan Baru", assigned: "03 Nov 2026", completed: "06 Nov 2026", score: 92, status: "done" },
  { employee: "Bagas Ramadhan", job: "Analis Keuangan", program: "Keselamatan Kerja Dasar", assigned: "05 Nov 2026", completed: "10 Nov 2026", score: 88, status: "done" },
  { employee: "Citra Maharani", job: "Staf SDM", program: "Kepatuhan SOP Operasional", assigned: "06 Nov 2026", completed: "11 Nov 2026", score: 94, status: "done" },
  { employee: "Dimas Saputra", job: "Analis Sistem", program: "Analisis Data Dasar", assigned: "09 Nov 2026", completed: "13 Nov 2026", score: 90, status: "done" },
  { employee: "Nabila Putri", job: "Staf Layanan", program: "Perlindungan Data Pribadi", assigned: "10 Nov 2026", completed: "16 Nov 2026", score: 96, status: "done" },
] as const;

const programOptions = [
  ...new Set([...activeAssignments, ...doneAssignments].map((row) => row.program)),
];
const jobOptions = [
  ...new Set([...activeAssignments, ...doneAssignments].map((row) => row.job)),
];

const statusStyles: Record<string, string> = {
  ongoing: "bg-emerald-50 text-emerald-700",
  notStarted: "bg-amber-50 text-amber-700",
  late: "bg-red-50 text-red-700",
  done: "bg-emerald-50 text-emerald-700",
};

type Tab = "active" | "done";

export default function HrAssignmentsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [tab, setTab] = useState<Tab>("active");
  const [programFilter, setProgramFilter] = useState("");
  const [jobFilter, setJobFilter] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");

  const warn = (message: string) => {
    setNoticeType("warning");
    setNotice(message);
  };
  const succeed = (message: string) => {
    setNoticeType("success");
    setNotice(message);
  };

  const matches = (program: string, job: string) =>
    (!programFilter || program === programFilter) && (!jobFilter || job === jobFilter);
  const activeRows = activeAssignments.filter((row) => matches(row.program, row.job));
  const doneRows = doneAssignments.filter((row) => matches(row.program, row.job));

  const tabs: { id: Tab; label: string }[] = [
    { id: "active", label: copy.tabs.active },
    { id: "done", label: copy.tabs.done },
  ];

  return (
    <HrShell
      activePage="assignments"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitles[tab]}</p>

        {/* Tab: Aktif / Selesai */}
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

        {/* Filter: Nama Program, Jabatan (kedua dropdown di kedua tab) */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative w-full sm:w-56">
            <select
              aria-label={copy.programFilter}
              className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
              onChange={(event) => setProgramFilter(event.target.value)}
              value={programFilter}
            >
              <option value="">{copy.programFilter}</option>
              {programOptions.map((program) => (
                <option key={program} value={program}>
                  {program}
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
              { key: "program", label: copy.programFilter, onChange: setProgramFilter, options: programOptions, placeholder: copy.programFilter, value: programFilter },
              { key: "job", label: copy.jobFilter, onChange: setJobFilter, options: jobOptions, placeholder: copy.jobFilter, value: jobFilter },
            ]}
            onReset={() => {
              setProgramFilter("");
              setJobFilter("");
            }}
          />

          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="ml-auto h-10 rounded-sm bg-brand-navy px-5 text-sm font-semibold text-white hover:bg-brand-sidebar transition-colors"
          >
            {copy.assignButton}
          </button>
        </div>

        {pickerOpen && (
          <EmployeePicker
            employees={activeRows.map((r, idx) => ({ id: String(idx), name: r.employee }))}
            onClose={() => setPickerOpen(false)}
            onConfirm={(ids) => {
              setPickerOpen(false);
              succeed(copy.pickerAssigned(ids.length));
            }}
          />
        )}

        {/* Tabel penugasan */}
        {(tab === "active" ? activeRows : doneRows).length === 0 ? (
          <EmptyState />
        ) : (
        <div className="overflow-x-auto rounded-md border border-border-default">
          {tab === "active" ? (
            <table className="w-full min-w-[1000px] table-fixed border-collapse text-left text-sm">
              <colgroup>
                <col className="w-[16%]" />
                <col className="w-[22%]" />
                <col className="w-[13%]" />
                <col className="w-[13%]" />
                <col className="w-[10%]" />
                <col className="w-[14%]" />
                <col className="w-[12%]" />
              </colgroup>
              <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-primary">
                <tr>
                  <th className="p-3.5">{copy.activeTable.employee}</th>
                  <th className="p-3.5">{copy.activeTable.program}</th>
                  <th className="p-3.5">{copy.activeTable.assigned}</th>
                  <th className="p-3.5">{copy.activeTable.due}</th>
                  <th className="p-3.5">{copy.activeTable.progress}</th>
                  <th className="p-3.5">{copy.activeTable.status}</th>
                  <th className="p-3.5">{copy.activeTable.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {activeRows.map((row) => (
                  <tr className="hover:bg-surface-selected/50" key={`${row.employee}-${row.program}`}>
                    <td className="truncate p-3.5 font-medium text-text-primary">{row.employee}</td>
                    <td className="truncate p-3.5 text-text-secondary">{row.program}</td>
                    <td className="truncate p-3.5 text-text-secondary">{row.assigned}</td>
                    <td className="truncate p-3.5 text-text-secondary">{row.due}</td>
                    <td className="p-3.5 text-text-secondary">{row.progress}%</td>
                    <td className="p-3.5">
                      <span
                        className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${statusStyles[row.status]}`}
                      >
                        {copy.statuses[row.status as keyof typeof copy.statuses]}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <button
                        className="text-[#2563EB] hover:opacity-80"
                        onClick={() => warn(copy.remindNotice(row.employee))}
                        type="button"
                      >
                        {copy.remind}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full min-w-[1000px] table-fixed border-collapse text-left text-sm">
              <colgroup>
                <col className="w-[16%]" />
                <col className="w-[24%]" />
                <col className="w-[13%]" />
                <col className="w-[13%]" />
                <col className="w-[9%]" />
                <col className="w-[13%]" />
                <col className="w-[12%]" />
              </colgroup>
              <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-primary">
                <tr>
                  <th className="p-3.5">{copy.doneTable.employee}</th>
                  <th className="p-3.5">{copy.doneTable.program}</th>
                  <th className="p-3.5">{copy.doneTable.assigned}</th>
                  <th className="p-3.5">{copy.doneTable.completed}</th>
                  <th className="p-3.5">{copy.doneTable.score}</th>
                  <th className="p-3.5">{copy.doneTable.status}</th>
                  <th className="p-3.5">{copy.doneTable.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {doneRows.map((row, index) => (
                  <tr
                    className={`hover:bg-surface-selected/50 ${index % 2 === 1 ? "bg-[#F9FAFB]" : ""}`}
                    key={`${row.employee}-${row.program}`}
                  >
                    <td className="truncate p-3.5 font-medium text-text-primary">{row.employee}</td>
                    <td className="truncate p-3.5 text-text-secondary">{row.program}</td>
                    <td className="truncate p-3.5 text-text-secondary">{row.assigned}</td>
                    <td className="truncate p-3.5 text-text-secondary">{row.completed}</td>
                    <td className="p-3.5 text-text-secondary">{row.score}</td>
                    <td className="p-3.5">
                      <span
                        className={`inline-flex rounded-sm px-2.5 py-0.5 text-xs font-medium ${statusStyles[row.status]}`}
                      >
                        {copy.statuses[row.status as keyof typeof copy.statuses]}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <button
                        className="text-[#2563EB] hover:opacity-80"
                        onClick={() => warn(copy.viewNotice(row.employee))}
                        type="button"
                      >
                        {copy.view}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </HrShell>
  );
}
