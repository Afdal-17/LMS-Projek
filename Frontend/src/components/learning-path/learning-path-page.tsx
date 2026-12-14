"use client";

import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

const learningPaths = {
  id: [
    {
      title: "Pengenalan Operasional Gudang",
      prerequisite: "none",
      type: "course",
      status: "complete",
    },
    {
      title: "Prosedur Penerimaan Barang",
      prerequisite: "stage1",
      type: "sop",
      status: "complete",
    },
    {
      title: "Penataan dan Penyimpanan Barang",
      prerequisite: "stage2",
      type: "course",
      status: "current",
    },
    {
      title: "Prosedur Pengambilan Barang",
      prerequisite: "stage3",
      type: "sop",
      status: "locked",
    },
    {
      title: "Keselamatan Operasional Gudang",
      prerequisite: "stage4",
      type: "course",
      status: "locked",
    },
    {
      title: "Asesmen Kompetensi Gudang",
      prerequisite: "stage5",
      type: "assessment",
      status: "locked",
    },
  ],
  en: [
    {
      title: "Warehouse Operations Introduction",
      prerequisite: "none",
      type: "course",
      status: "complete",
    },
    {
      title: "Goods Receiving Procedures",
      prerequisite: "stage1",
      type: "sop",
      status: "complete",
    },
    {
      title: "Goods Organization and Storage",
      prerequisite: "stage2",
      type: "course",
      status: "current",
    },
    {
      title: "Goods Picking Procedures",
      prerequisite: "stage3",
      type: "sop",
      status: "locked",
    },
    {
      title: "Warehouse Operational Safety",
      prerequisite: "stage4",
      type: "course",
      status: "locked",
    },
    {
      title: "Warehouse Competency Assessment",
      prerequisite: "stage5",
      type: "assessment",
      status: "locked",
    },
  ],
} as const;

type LearningPathStep = (typeof learningPaths.id)[number];
type StepStatus = LearningPathStep["status"];
type StepType = LearningPathStep["type"];
type Prerequisite = LearningPathStep["prerequisite"];

const translations = {
  id: {
    pageTitle: "Jalur Belajar",
    subtitle: "Urutan belajar yang disusun untuk posisi Anda.",
    position: "Staf Gudang",
    completed: "2 dari 6 tahap selesai",
    prerequisites: {
      none: "Prasyarat: Tidak ada",
      stage1: "Prasyarat: Selesaikan tahap 1",
      stage2: "Prasyarat: Selesaikan tahap 2",
      stage3: "Prasyarat: Selesaikan tahap 3",
      stage4: "Prasyarat: Selesaikan tahap 4",
      stage5: "Prasyarat: Selesaikan tahap 5",
    },
    types: {
      course: "Kursus",
      sop: "SOP",
      assessment: "Asesmen",
    },
    statuses: {
      complete: "Selesai",
      current: "Saat ini",
      locked: "Terkunci",
    },
  },
  en: {
    pageTitle: "Learning Path",
    subtitle: "A learning sequence designed for your position.",
    position: "Warehouse Staff",
    completed: "2 of 6 steps completed",
    prerequisites: {
      none: "Prerequisite: None",
      stage1: "Prerequisite: Complete step 1",
      stage2: "Prerequisite: Complete step 2",
      stage3: "Prerequisite: Complete step 3",
      stage4: "Prerequisite: Complete step 4",
      stage5: "Prerequisite: Complete step 5",
    },
    types: {
      course: "Course",
      sop: "SOP",
      assessment: "Assessment",
    },
    statuses: {
      complete: "Complete",
      current: "In progress",
      locked: "Locked",
    },
  },
} as const;

export default function LearningPathPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];

  const prerequisiteLabel: Record<Prerequisite, string> = copy.prerequisites;
  const typeLabel: Record<StepType, string> = copy.types;
  const statusLabel: Record<StepStatus, string> = copy.statuses;

  return (
    <EmployeeShell
      activePage="learning-path"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <section aria-label={copy.position} className="mt-6">
        <div className="flex items-center justify-between gap-4 bg-[#F3F4F6] px-4 py-3 text-sm">
          <h2 className="font-semibold text-text-primary">{copy.position}</h2>
          <p className="text-text-secondary">{copy.completed}</p>
        </div>

        <ol className="mt-6">
          {learningPaths[locale].map((step, index) => (
            <li
              aria-current={step.status === "current" ? "step" : undefined}
              className={`grid min-h-[72px] grid-cols-[40px_minmax(0,1fr)] items-center gap-x-4 gap-y-2 border-b border-border-default px-4 py-3 sm:grid-cols-[40px_minmax(0,1fr)_96px_96px] sm:gap-x-4 ${
                step.status === "current" ? "bg-surface-selected" : ""
              }`}
              key={step.title}
            >
              <span
                className={`flex size-8 items-center justify-center rounded-sm text-sm font-semibold ${
                  step.status === "current"
                    ? "bg-white text-brand-navy"
                    : "bg-[#F3F4F6] text-text-secondary"
                }`}
              >
                {index + 1}
              </span>

              <div className="min-w-0">
                <h3 className="text-sm font-semibold leading-5 text-text-primary">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs leading-[18px] text-text-secondary">
                  {prerequisiteLabel[step.prerequisite]}
                </p>
              </div>

              <span className="col-start-2 text-sm text-text-secondary sm:col-start-auto">
                {typeLabel[step.type]}
              </span>

              <span
                className={`col-start-2 inline-flex min-w-[96px] justify-center rounded-sm px-2 py-1 text-xs leading-[18px] sm:col-start-auto ${
                  step.status === "complete"
                    ? "bg-[#DCFCE7] text-[#15803D]"
                    : step.status === "locked"
                      ? "bg-[#F3F4F6] text-text-secondary"
                      : "text-brand-navy"
                }`}
              >
                {statusLabel[step.status]}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </EmployeeShell>
  );
}
