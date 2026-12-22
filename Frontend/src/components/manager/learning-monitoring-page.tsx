"use client";

import { useMemo, useState } from "react";
import { ManagerShell } from "@/components/manager/manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { EmptyState } from "@/components/ui/empty-error-state";

const courses = [
  { id: "safety", idName: "Keselamatan Kerja", enName: "Workplace Safety" },
  { id: "receiving", idName: "Penerimaan Barang", enName: "Goods Receiving" },
  {
    id: "handling",
    idName: "Penanganan Barang",
    enName: "Goods Handling",
  },
  {
    id: "inventory",
    idName: "Sistem Inventori",
    enName: "Inventory System",
  },
  {
    id: "ethics",
    idName: "Etika dan Kepatuhan Kerja",
    enName: "Workplace Ethics and Compliance",
  },
] as const;

type CourseId = (typeof courses)[number]["id"];
type CourseFilter = "all" | CourseId;
type Member = {
  name: string;
  completed: Record<CourseId, boolean>;
  overdueCourses: CourseId[];
  lastActive: string;
};
type ProgressStatus = "inProgress" | "completed" | "overdue";
type StatusFilter = "all" | ProgressStatus;

const members: Member[] = [
  {
    name: "Budi Santoso",
    completed: {
      safety: true,
      receiving: true,
      handling: false,
      inventory: true,
      ethics: false,
    },
    overdueCourses: [],
    lastActive: "07 Des 2026",
  },
  {
    name: "Siti Rahmah",
    completed: {
      safety: true,
      receiving: true,
      handling: true,
      inventory: true,
      ethics: true,
    },
    overdueCourses: [],
    lastActive: "07 Des 2026",
  },
  {
    name: "Andi Wijaya",
    completed: {
      safety: true,
      receiving: false,
      handling: false,
      inventory: true,
      ethics: false,
    },
    overdueCourses: ["handling"],
    lastActive: "06 Des 2026",
  },
  {
    name: "Dewi Lestari",
    completed: {
      safety: true,
      receiving: true,
      handling: true,
      inventory: false,
      ethics: true,
    },
    overdueCourses: [],
    lastActive: "06 Des 2026",
  },
  {
    name: "Rizky Pratama",
    completed: {
      safety: false,
      receiving: true,
      handling: false,
      inventory: false,
      ethics: false,
    },
    overdueCourses: [],
    lastActive: "05 Des 2026",
  },
];

const translations = {
  id: {
    pageTitle: "Pantau Pembelajaran",
    subtitle: "Progres pembelajaran wajib setiap anggota tim.",
    allCourses: "Semua kursus",
    allStatuses: "Semua status",
    status: "Status",
    name: "Nama",
    requiredCourses: "Kursus wajib",
    completed: "Selesai",
    progress: "Progres",
    overdue: "Terlambat",
    lastActive: "Terakhir aktif",
    statuses: {
      inProgress: "Berjalan",
      completed: "Selesai",
      overdue: "Terlambat",
    },
  },
  en: {
    pageTitle: "Learning Monitoring",
    subtitle: "Mandatory learning progress for each team member.",
    allCourses: "All courses",
    allStatuses: "All statuses",
    status: "Status",
    name: "Name",
    requiredCourses: "Required courses",
    completed: "Completed",
    progress: "Progress",
    overdue: "Overdue",
    lastActive: "Last active",
    statuses: {
      inProgress: "In progress",
      completed: "Completed",
      overdue: "Overdue",
    },
  },
} as const;

function getCourseProgress(member: Member, selectedCourse: CourseFilter) {
  if (selectedCourse === "all") {
    const completed = Object.values(member.completed).filter(Boolean).length;
    return {
      completed,
      total: courses.length,
      overdue: member.overdueCourses.length,
    };
  }

  return {
    completed: Number(member.completed[selectedCourse]),
    total: 1,
    overdue: Number(member.overdueCourses.includes(selectedCourse)),
  };
}

function getProgressStatus(
  progress: ReturnType<typeof getCourseProgress>,
): ProgressStatus {
  if (progress.completed === progress.total) {
    return "completed";
  }
  if (progress.overdue > 0) {
    return "overdue";
  }
  return "inProgress";
}

export default function LearningMonitoringPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [courseFilter, setCourseFilter] = useState<CourseFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const copy = translations[locale];

  const filteredMembers = useMemo(
    () =>
      members.filter((member) => {
        const progress = getCourseProgress(member, courseFilter);
        const matchesStatus =
          statusFilter === "all" || getProgressStatus(progress) === statusFilter;
        return matchesStatus;
      }),
    [courseFilter, statusFilter],
  );

  const getCourseName = (course: (typeof courses)[number]) =>
    locale === "id" ? course.idName : course.enName;

  return (
    <ManagerShell
      activePage="learning"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <div className="mt-6 flex flex-wrap gap-4">
        <label className="flex h-10 w-full max-w-[208px] items-center border border-border-default px-3 text-sm text-text-primary">
          <span className="sr-only">{copy.requiredCourses}</span>
          <select
            className="w-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onChange={(event) =>
              setCourseFilter(event.target.value as CourseFilter)
            }
            value={courseFilter}
          >
            <option value="all">{copy.allCourses}</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {getCourseName(course)}
              </option>
            ))}
          </select>
        </label>

        <label className="flex h-10 w-full max-w-[208px] items-center border border-border-default px-3 text-sm text-text-primary">
          <span className="sr-only">{copy.status}</span>
          <select
            className="w-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onChange={(event) =>
              setStatusFilter(event.target.value as StatusFilter)
            }
            value={statusFilter}
          >
            <option value="all">{copy.allStatuses}</option>
            <option value="inProgress">{copy.statuses.inProgress}</option>
            <option value="completed">{copy.statuses.completed}</option>
            <option value="overdue">{copy.statuses.overdue}</option>
          </select>
        </label>
        <FilterTrigger
          fields={[
            {
              key: "course",
              label: copy.requiredCourses,
              onChange: (value) => setCourseFilter(value as CourseFilter),
              options: [
                { value: "all", label: copy.allCourses },
                ...courses.map((course) => ({
                  value: course.id,
                  label: getCourseName(course),
                })),
              ],
              placeholder: copy.requiredCourses,
              value: courseFilter,
            },
            {
              key: "status",
              label: copy.status,
              onChange: (value) => setStatusFilter(value as StatusFilter),
              options: [
                { value: "all", label: copy.allStatuses },
                { value: "inProgress", label: copy.statuses.inProgress },
                { value: "completed", label: copy.statuses.completed },
                { value: "overdue", label: copy.statuses.overdue },
              ],
              placeholder: copy.status,
              value: statusFilter,
            },
          ]}
          onReset={() => {
            setCourseFilter("all");
            setStatusFilter("all");
          }}
        />
      </div>

      {filteredMembers.length === 0 ? (
        <EmptyState />
      ) : (
      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[860px] table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[22%]" />
            <col className="w-[14%]" />
            <col className="w-[14%]" />
            <col className="w-[24%]" />
            <col className="w-[12%]" />
            <col className="w-[14%]" />
          </colgroup>
          <thead>
            <tr className="h-12 border-b border-border-default bg-[#F3F4F6] text-sm font-medium text-text-primary">
              <th className="px-3 font-medium">{copy.name}</th>
              <th className="px-3 font-medium">{copy.requiredCourses}</th>
              <th className="px-3 font-medium">{copy.completed}</th>
              <th className="px-3 font-medium">{copy.progress}</th>
              <th className="px-3 font-medium">{copy.overdue}</th>
              <th className="px-3 font-medium">{copy.lastActive}</th>
            </tr>
          </thead>
          <tbody>
            {filteredMembers.map((member) => {
              const progress = getCourseProgress(member, courseFilter);
              const percentage = Math.round(
                (progress.completed / progress.total) * 100,
              );

              return (
                <tr
                  className="h-16 border-b border-border-default text-sm text-text-primary"
                  key={member.name}
                >
                  <th className="px-3 text-left font-medium">{member.name}</th>
                  <td className="px-3">{progress.total}</td>
                  <td className="px-3">{progress.completed}</td>
                  <td className="px-3">
                    <div
                      aria-label={`${copy.progress}: ${percentage}%`}
                      aria-valuemax={100}
                      aria-valuemin={0}
                      aria-valuenow={percentage}
                      className="h-1 w-full bg-[#E5E7EB]"
                      role="progressbar"
                    >
                      <div
                        className="h-full bg-brand-navy"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </td>
                  <td
                    className={
                      progress.overdue > 0 ? "px-3 text-[#B91C1C]" : "px-3"
                    }
                  >
                    {progress.overdue}
                  </td>
                  <td className="px-3 whitespace-nowrap text-text-secondary">
                    {member.lastActive}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      )}

    </ManagerShell>
  );
}
