"use client";

import { Check, LockKeyhole, Play } from "lucide-react";
import { useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

const tasks = {
  id: [
    {
      title: "Penyegaran K3 dan keselamatan gudang",
      detail: "Terlambat 3 hari",
      type: "Kursus",
      status: "Terlambat",
      due: "30 Nov 2026",
      action: "Lanjutkan",
      overdue: true,
    },
    {
      title: "Konfirmasi SOP penanganan material",
      detail: "SOP-HSE-014 v3.2",
      type: "SOP",
      status: "Wajib",
      due: "12 Des 2026",
      action: "Baca SOP",
      overdue: false,
    },
    {
      title: "Asesmen keselamatan kerja dasar",
      detail: "",
      type: "Asesmen",
      status: "Wajib",
      due: "14 Des 2026",
      action: "Mulai asesmen",
      overdue: false,
    },
    {
      title: "Pengenalan sistem inventori",
      detail: "",
      type: "Kursus",
      status: "Wajib",
      due: "16 Des 2026",
      action: "Mulai kursus",
      overdue: false,
    },
    {
      title: "Komunikasi efektif di tempat kerja",
      detail: "",
      type: "Kursus",
      status: "Opsional",
      due: "18 Des 2026",
      action: "Lihat kursus",
      overdue: false,
    },
  ],
  en: [
    {
      title: "Warehouse safety refresher",
      detail: "Overdue by 3 days",
      type: "Course",
      status: "Overdue",
      due: "30 Nov 2026",
      action: "Continue",
      overdue: true,
    },
    {
      title: "Confirm material handling SOP",
      detail: "SOP-HSE-014 v3.2",
      type: "SOP",
      status: "Required",
      due: "12 Dec 2026",
      action: "Read SOP",
      overdue: false,
    },
    {
      title: "Basic workplace safety assessment",
      detail: "",
      type: "Assessment",
      status: "Required",
      due: "14 Dec 2026",
      action: "Start assessment",
      overdue: false,
    },
    {
      title: "Inventory system introduction",
      detail: "",
      type: "Course",
      status: "Required",
      due: "16 Dec 2026",
      action: "Start course",
      overdue: false,
    },
    {
      title: "Effective communication at work",
      detail: "",
      type: "Course",
      status: "Optional",
      due: "18 Dec 2026",
      action: "View course",
      overdue: false,
    },
  ],
};

const learningSteps = {
  id: [
    { title: "Orientasi", state: "done" },
    { title: "Dasar K3", state: "done" },
    { title: "SOP gudang", state: "current" },
    { title: "Inventori", state: "locked" },
    { title: "Asesmen", state: "locked" },
    { title: "Praktik", state: "locked" },
  ],
  en: [
    { title: "Orientation", state: "done" },
    { title: "Safety Basics", state: "done" },
    { title: "Warehouse SOP", state: "current" },
    { title: "Inventory", state: "locked" },
    { title: "Assessment", state: "locked" },
    { title: "Practical", state: "locked" },
  ],
} as const;

const translations = {
  id: {
    pageTitle: "Dashboard",
    taskHeading: "Perlu dikerjakan",
    taskCount: "tugas",
    actionUnavailable: (action: string) =>
      `Aksi "${action}" belum terhubung ke layanan LMS.`,
    closeNotice: "Tutup pemberitahuan",
    close: "Tutup",
    learningPath: "Learning path: Staf Gudang Level 1",
    stepsCompleted: "2 dari 6 tahap selesai",
    stepStatus: {
      done: "Selesai",
      current: "Saat ini",
      locked: "Terkunci",
    },
    competencies: "Status kompetensi",
    requiredCourses: "Kursus wajib",
    requiredCoursesCount: "7 dari 9",
    sopConfirmations: "Konfirmasi SOP",
    sopConfirmationsCount: "4 dari 5",
    assessments: "Asesmen",
    assessmentsPassed: "3 dari 4 lulus",
    practicalEvaluation: "Evaluasi praktik",
    notScheduled: "Belum dijadwalkan",
    expiringCertificate: "Sertifikat segera berakhir",
    certificateName: "K3 Gudang",
    certificateExpires: "Berakhir 20 Des 2026",
    renew: "Perpanjang",
    certificateUnavailable:
      "Perpanjangan sertifikat belum terhubung ke layanan LMS.",
  },
  en: {
    pageTitle: "Dashboard",
    taskHeading: "Tasks to complete",
    taskCount: "tasks",
    actionUnavailable: (action: string) =>
      `"${action}" is not connected to the LMS yet.`,
    closeNotice: "Close notification",
    close: "Close",
    learningPath: "Learning path: Warehouse Staff Level 1",
    stepsCompleted: "2 of 6 steps completed",
    stepStatus: {
      done: "Complete",
      current: "In progress",
      locked: "Locked",
    },
    competencies: "Competency status",
    requiredCourses: "Required courses",
    requiredCoursesCount: "7 of 9",
    sopConfirmations: "SOP confirmations",
    sopConfirmationsCount: "4 of 5",
    assessments: "Assessments",
    assessmentsPassed: "3 of 4 passed",
    practicalEvaluation: "Practical evaluation",
    notScheduled: "Not scheduled",
    expiringCertificate: "Certificate expiring soon",
    certificateName: "Warehouse Safety",
    certificateExpires: "Expires 20 Dec 2026",
    renew: "Renew",
    certificateUnavailable:
      "Certificate renewal is not connected to the LMS yet.",
  },
} as const;

export default function Dashboard() {
  const { locale, setLocale } = useEmployeeLocale();
  const [actionNotice, setActionNotice] = useState("");
  const copy = translations[locale];

  return (
    <EmployeeShell
      activePage="dashboard"
      aside={
        <>
          <section aria-labelledby="competencies-heading">
            <h2 className="text-base font-semibold" id="competencies-heading">
              {copy.competencies}
            </h2>
            <dl className="mt-5 space-y-5">
              <div>
                <dt className="text-xs text-text-secondary">
                  {copy.requiredCourses}
                </dt>
                <dd className="mt-1 text-sm font-semibold">
                  {copy.requiredCoursesCount}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-text-secondary">
                  {copy.sopConfirmations}
                </dt>
                <dd className="mt-1 text-sm font-semibold">
                  {copy.sopConfirmationsCount}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-text-secondary">
                  {copy.assessments}
                </dt>
                <dd className="mt-1 text-sm font-semibold">
                  {copy.assessmentsPassed}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-text-secondary">
                  {copy.practicalEvaluation}
                </dt>
                <dd className="mt-1 text-sm font-semibold">
                  {copy.notScheduled}
                </dd>
              </div>
            </dl>
          </section>

          <section
            aria-labelledby="certificates-heading"
            className="mt-6 border-t border-border-default pt-6"
          >
            <h2 className="text-base font-semibold" id="certificates-heading">
              {copy.expiringCertificate}
            </h2>
            <h3 className="mt-5 text-sm font-semibold">
              {copy.certificateName}
            </h3>
            <p className="mt-2 text-sm text-text-secondary">
              {copy.certificateExpires}
            </p>
            <button
              className="mt-4 text-sm text-action-link hover:underline"
              onClick={() => setActionNotice(copy.certificateUnavailable)}
              type="button"
            >
              {copy.renew}
            </button>
          </section>
        </>
      }
      locale={locale}
      onLocaleChange={(nextLocale) => {
        setLocale(nextLocale);
        setActionNotice("");
      }}
      pageTitle={copy.pageTitle}
    >
      <>
            <section aria-labelledby="tasks-heading">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-semibold" id="tasks-heading">
                  {copy.taskHeading}
                </h2>
                <span className="text-sm text-text-secondary">
                  {tasks[locale].length} {copy.taskCount}
                </span>
              </div>

              <div className="divide-y divide-border-default">
                {tasks[locale].map((task) => (
                  <article
                    className="grid gap-2 py-3.5 xl:grid-cols-[minmax(0,1fr)_80px_106px_108px_116px] xl:items-center xl:gap-3"
                    key={task.title}
                  >
                    <div className="min-w-0">
                      <h3 className="text-sm font-medium leading-5">
                        {task.title}
                      </h3>
                      {task.detail && (
                        <p className="mt-1 text-xs text-text-secondary">
                          {task.detail}
                        </p>
                      )}
                    </div>
                    <span className="text-sm text-text-secondary">
                      {task.type}
                    </span>
                    <span
                      className={`inline-flex min-w-[92px] justify-center rounded-sm px-2 py-1 text-xs ${
                        task.overdue
                          ? "bg-[#FEE2E2] text-[#B91C1C]"
                          : "bg-[#F3F4F6] text-text-secondary"
                      }`}
                    >
                      {task.status}
                    </span>
                    <span className="text-sm text-text-secondary">
                      {task.due}
                    </span>
                    <button
                      className="justify-self-start text-sm text-action-link hover:underline xl:justify-self-end"
                      onClick={() =>
                        setActionNotice(
                          copy.actionUnavailable(task.action),
                        )
                      }
                      type="button"
                    >
                      {task.action}
                    </button>
                  </article>
                ))}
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
            </section>

            <section aria-labelledby="learning-path-heading" className="mt-7">
              <h2 className="text-base font-semibold" id="learning-path-heading">
                {copy.learningPath}
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                {copy.stepsCompleted}
              </p>

              <ol className="mt-4 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 xl:grid-cols-6">
                {learningSteps[locale].map((step) => {
                  const done = step.state === "done";
                  const current = step.state === "current";
                  const StepIcon = done ? Check : current ? Play : LockKeyhole;

                  return (
                    <li
                      className="flex min-w-0 items-start gap-3"
                      key={step.title}
                    >
                      <span
                        className={`flex size-8 shrink-0 items-center justify-center rounded-sm ${
                          done
                            ? "bg-[#DCFCE7] text-[#15803D]"
                            : current
                              ? "bg-surface-selected text-brand-navy"
                              : "bg-[#F3F4F6] text-[#9CA3AF]"
                        }`}
                      >
                        <StepIcon
                          aria-hidden="true"
                          className={`size-4 ${current ? "fill-current" : ""}`}
                        />
                      </span>
                      <span className="min-w-0">
                        <span
                          className={`block truncate text-sm ${
                            done
                              ? "text-[#15803D]"
                              : current
                                ? "text-text-primary"
                                : "text-[#9CA3AF]"
                          }`}
                        >
                          {step.title}
                        </span>
                        <span className="mt-1 block text-xs text-text-secondary">
                          {copy.stepStatus[step.state]}
                        </span>
                      </span>
                    </li>
                  );
                })}
              </ol>
            </section>
      </>
    </EmployeeShell>
  );
}
