"use client";

import { useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

const courses = {
  id: [
    {
      title: "Orientasi Karyawan Baru",
      progress: 40,
      completed: 2,
      modules: 5,
      type: "mandatory",
    },
    {
      title: "Keselamatan dan Kesehatan Kerja",
      progress: 60,
      completed: 3,
      modules: 5,
      type: "mandatory",
    },
    {
      title: "Pengenalan SOP Perusahaan",
      progress: 25,
      completed: 1,
      modules: 4,
      type: "mandatory",
    },
    {
      title: "Keamanan Informasi Dasar",
      progress: 50,
      completed: 2,
      modules: 4,
      type: "mandatory",
    },
    {
      title: "Etika dan Kepatuhan Kerja",
      progress: 20,
      completed: 1,
      modules: 5,
      type: "mandatory",
    },
    {
      title: "Komunikasi di Tempat Kerja",
      progress: 0,
      completed: 0,
      modules: 4,
      type: "optional",
    },
  ],
  en: [
    {
      title: "New Employee Orientation",
      progress: 40,
      completed: 2,
      modules: 5,
      type: "mandatory",
    },
    {
      title: "Occupational Health and Safety",
      progress: 60,
      completed: 3,
      modules: 5,
      type: "mandatory",
    },
    {
      title: "Introduction to Company SOPs",
      progress: 25,
      completed: 1,
      modules: 4,
      type: "mandatory",
    },
    {
      title: "Information Security Basics",
      progress: 50,
      completed: 2,
      modules: 4,
      type: "mandatory",
    },
    {
      title: "Workplace Ethics and Compliance",
      progress: 20,
      completed: 1,
      modules: 5,
      type: "mandatory",
    },
    {
      title: "Workplace Communication",
      progress: 0,
      completed: 0,
      modules: 4,
      type: "optional",
    },
  ],
} as const;

const translations = {
  id: {
    pageTitle: "Pembelajaran Saya",
    subtitle: "Daftar pembelajaran yang perlu Anda selesaikan.",
    progress: (percent: number, completed: number, total: number) =>
      `Progres ${percent}% · ${completed} dari ${total} modul`,
    progressLabel: (title: string, percent: number) =>
      `Progres ${title}: ${percent}%`,
    mandatory: "Wajib",
    optional: "Opsional",
    continue: "Lanjutkan",
    actionUnavailable: (title: string) =>
      `Pembelajaran "${title}" belum terhubung ke layanan LMS.`,
    closeNotice: "Tutup pemberitahuan",
    close: "Tutup",
  },
  en: {
    pageTitle: "My Learning",
    subtitle: "A list of learning courses you need to complete.",
    progress: (percent: number, completed: number, total: number) =>
      `${percent}% complete · ${completed} of ${total} modules`,
    progressLabel: (title: string, percent: number) =>
      `${title} progress: ${percent}%`,
    mandatory: "Required",
    optional: "Optional",
    continue: "Continue",
    actionUnavailable: (title: string) =>
      `"${title}" is not connected to the LMS yet.`,
    closeNotice: "Close notification",
    close: "Close",
  },
} as const;

export default function LearningPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [actionNotice, setActionNotice] = useState("");
  const copy = translations[locale];

  return (
    <EmployeeShell
      activePage="learning"
      locale={locale}
      onLocaleChange={(nextLocale) => {
        setLocale(nextLocale);
        setActionNotice("");
      }}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <ul className="mt-7">
        {courses[locale].map((course) => (
          <li
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 border-b border-border-default py-5 lg:grid-cols-[minmax(0,1fr)_72px_88px] lg:gap-x-6"
            key={course.title}
          >
            <div className="min-w-0">
              <h2 className="text-sm font-semibold leading-5 text-text-primary">
                {course.title}
              </h2>
              <p className="mt-1 text-xs leading-[18px] text-text-secondary">
                {copy.progress(
                  course.progress,
                  course.completed,
                  course.modules,
                )}
              </p>
              <div
                aria-label={copy.progressLabel(course.title, course.progress)}
                aria-valuemax={100}
                aria-valuemin={0}
                aria-valuenow={course.progress}
                className="mt-2 h-1 w-full overflow-hidden rounded-sm bg-[#E5E7EB]"
                role="progressbar"
              >
                <div
                  className="h-full bg-brand-navy"
                  style={{ width: `${course.progress}%` }}
                />
              </div>
            </div>

            <span className="justify-self-end rounded-sm bg-[#F3F4F6] px-2 py-1 text-xs leading-[18px] text-text-secondary lg:justify-self-center">
              {course.type === "mandatory" ? copy.mandatory : copy.optional}
            </span>

            <button
              className="col-start-2 justify-self-end text-sm text-action-link hover:underline lg:col-start-auto"
              onClick={() => setActionNotice(copy.actionUnavailable(course.title))}
              type="button"
            >
              {copy.continue}
            </button>
          </li>
        ))}
      </ul>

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
