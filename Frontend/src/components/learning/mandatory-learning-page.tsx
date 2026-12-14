"use client";

import { useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

const requiredLearning = {
  id: [
    {
      title: "Keselamatan Kerja Dasar",
      dueDate: "01 Des 2026",
      recurrence: "Setiap tahun",
      progress: 25,
      status: "overdue",
      action: "Lanjutkan",
    },
    {
      title: "Penanganan Barang",
      dueDate: "15 Des 2026",
      recurrence: "Setiap tahun",
      progress: 60,
      status: "inProgress",
      action: "Lanjutkan",
    },
    {
      title: "Prosedur Tanggap Darurat",
      dueDate: "20 Des 2026",
      recurrence: "Setiap tahun",
      progress: 0,
      status: "inProgress",
      action: "Mulai",
    },
    {
      title: "Etika dan Kepatuhan",
      dueDate: "30 Nov 2026",
      recurrence: "Setiap 2 tahun",
      progress: 100,
      status: "complete",
      action: "Lihat",
    },
    {
      title: "Keamanan Data",
      dueDate: "30 Nov 2026",
      recurrence: "Setiap tahun",
      progress: 100,
      status: "complete",
      action: "Lihat",
    },
  ],
  en: [
    {
      title: "Workplace Safety Basics",
      dueDate: "01 Dec 2026",
      recurrence: "Annually",
      progress: 25,
      status: "overdue",
      action: "Continue",
    },
    {
      title: "Goods Handling",
      dueDate: "15 Dec 2026",
      recurrence: "Annually",
      progress: 60,
      status: "inProgress",
      action: "Continue",
    },
    {
      title: "Emergency Response Procedures",
      dueDate: "20 Dec 2026",
      recurrence: "Annually",
      progress: 0,
      status: "inProgress",
      action: "Start",
    },
    {
      title: "Ethics and Compliance",
      dueDate: "30 Nov 2026",
      recurrence: "Every 2 years",
      progress: 100,
      status: "complete",
      action: "View",
    },
    {
      title: "Data Security",
      dueDate: "30 Nov 2026",
      recurrence: "Annually",
      progress: 100,
      status: "complete",
      action: "View",
    },
  ],
} as const;

const translations = {
  id: {
    pageTitle: "Pembelajaran Wajib",
    subtitle: "Pelatihan wajib yang harus Anda selesaikan.",
    title: "Judul",
    dueDate: "Batas waktu",
    recurrence: "Berlaku ulang",
    progress: "Progres",
    status: "Status",
    action: "Aksi",
    overdue: "Terlambat",
    inProgress: "Berjalan",
    complete: "Selesai",
    progressLabel: (title: string, value: number) =>
      `Progres ${title}: ${value}%`,
    unavailable: (title: string) =>
      `Pembelajaran "${title}" belum terhubung ke layanan LMS.`,
    closeNotice: "Tutup pemberitahuan",
    close: "Tutup",
  },
  en: {
    pageTitle: "Mandatory Learning",
    subtitle: "Required training that you need to complete.",
    title: "Title",
    dueDate: "Due date",
    recurrence: "Recurs",
    progress: "Progress",
    status: "Status",
    action: "Action",
    overdue: "Overdue",
    inProgress: "In progress",
    complete: "Complete",
    progressLabel: (title: string, value: number) =>
      `${title} progress: ${value}%`,
    unavailable: (title: string) =>
      `"${title}" is not connected to the LMS yet.`,
    closeNotice: "Close notification",
    close: "Close",
  },
} as const;

type LearningStatus = (typeof requiredLearning.id)[number]["status"];

export default function MandatoryLearningPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [actionNotice, setActionNotice] = useState("");
  const copy = translations[locale];

  const statusLabel: Record<LearningStatus, string> = {
    overdue: copy.overdue,
    inProgress: copy.inProgress,
    complete: copy.complete,
  };

  return (
    <EmployeeShell
      activePage="mandatory"
      locale={locale}
      onLocaleChange={(nextLocale) => {
        setLocale(nextLocale);
        setActionNotice("");
      }}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <div className="mt-7 overflow-x-auto">
        <table className="w-full min-w-[900px] table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[31.5%]" />
            <col className="w-[13.5%]" />
            <col className="w-[13.5%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[13.5%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-border-default text-sm text-text-secondary">
              <th className="pb-3 font-normal">{copy.title}</th>
              <th className="pb-3 font-normal">{copy.dueDate}</th>
              <th className="pb-3 font-normal">{copy.recurrence}</th>
              <th className="pb-3 font-normal">{copy.progress}</th>
              <th className="pb-3 font-normal">{copy.status}</th>
              <th className="pb-3 font-normal">{copy.action}</th>
            </tr>
          </thead>
          <tbody>
            {requiredLearning[locale].map((learning) => (
              <tr
                className="h-20 border-b border-border-default"
                key={learning.title}
              >
                <th className="pr-4 text-sm font-normal text-text-primary">
                  {learning.title}
                </th>
                <td className="text-sm text-text-primary">
                  {learning.dueDate}
                </td>
                <td className="text-sm text-text-primary">
                  {learning.recurrence}
                </td>
                <td className="pr-5">
                  <div
                    aria-label={copy.progressLabel(
                      learning.title,
                      learning.progress,
                    )}
                    aria-valuemax={100}
                    aria-valuemin={0}
                    aria-valuenow={learning.progress}
                    className="w-full"
                    role="progressbar"
                  >
                    <span className="mb-1 block text-xs leading-[18px] text-text-secondary">
                      {learning.progress}%
                    </span>
                    <span
                      aria-hidden="true"
                      className="block h-1 w-full bg-[#E5E7EB]"
                    >
                      <span
                        className="block h-full bg-brand-navy"
                        style={{ width: `${learning.progress}%` }}
                      />
                    </span>
                  </div>
                </td>
                <td>
                  <span
                    className={`inline-flex min-w-[76px] justify-center rounded-sm px-2 py-1 text-xs leading-[18px] ${
                      learning.status === "overdue"
                        ? "bg-[#FEE2E2] text-[#B91C1C]"
                        : learning.status === "complete"
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "bg-[#F3F4F6] text-text-secondary"
                    }`}
                  >
                    {statusLabel[learning.status]}
                  </span>
                </td>
                <td>
                  <button
                    className="text-sm text-action-link hover:underline"
                    onClick={() =>
                      setActionNotice(copy.unavailable(learning.title))
                    }
                    type="button"
                  >
                    {learning.action}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {actionNotice && (
        <div
          aria-live="polite"
          className="mt-4 flex items-center justify-between gap-4 border border-border-default bg-[#F9FAFB] px-4 py-3 text-sm text-text-secondary"
          role="status"
        >
          <span>{actionNotice}</span>
          <button
            aria-label={copy.closeNotice}
            className="shrink-0 text-action-link hover:underline"
            onClick={() => setActionNotice("")}
            type="button"
          >
            {copy.close}
          </button>
        </div>
      )}
    </EmployeeShell>
  );
}
