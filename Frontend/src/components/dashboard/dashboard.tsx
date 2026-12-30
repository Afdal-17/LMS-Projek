"use client";

import { Check, LockKeyhole, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";
import { dashboardService } from "@/lib/dashboardService";
import { learningPathService } from "@/lib/learningPathService";
import { sopService, type SopAssignment } from "@/lib/sopService";
import { getApiErrorMessage } from "@/lib/api";
import {
  DashboardKpiGrid,
  DashboardWireframePanels,
  type DepartmentPerf,
  type RecentActivityItem,
  type TasksAttention,
} from "@/components/ui/dashboard-panels";

interface PersonalStats {
  assignments_total: number;
  assignments_completed: number;
  pending_sop_acks: number;
  certificates_active: number;
  assessments_taken: number;
  average_score: number;
  courses_in_progress: number;
  learning_completion_percent?: number;
  mandatory_tasks_pending?: number;
  upcoming_deadlines?: number;
  learning_performance?: DepartmentPerf[];
  tasks_requiring_attention?: TasksAttention;
  recent_activities?: RecentActivityItem[];
}

interface AssignmentRow {
  id: string;
  item_type?: string | null;
  status: string;
  is_mandatory?: boolean;
  due_at?: string | null;
  learning_path?: { title_id?: string; title_en?: string } | null;
  learningPath?: { title_id?: string; title_en?: string } | null;
}

interface PathRow {
  id: string;
  title: string;
  items_count?: number;
  is_active?: boolean;
}

const translations = {
  id: {
    pageTitle: "Dashboard",
    taskHeading: "Perlu dikerjakan",
    taskCount: "tugas",
    loading: "Memuat data dashboard...",
    emptyTasks: "Tidak ada tugas aktif saat ini.",
    loadFailed: "Gagal memuat data dashboard dari server.",
    learningPathHeading: "Jalur belajar aktif",
    noPath: "Belum ada jalur belajar aktif.",
    itemsCount: (count: number) => `${count} item pembelajaran`,
    stepStatus: {
      done: "Selesai",
      current: "Aktif",
      locked: "Tertunda",
    },
    types: {
      course: "Kursus",
      sop: "SOP",
      assessment: "Asesmen",
    } as Record<string, string>,
    statuses: {
      overdue: "Terlambat",
      assigned: "Wajib",
      in_progress: "Berjalan",
      completed: "Selesai",
    } as Record<string, string>,
    actions: {
      course: "Buka kursus",
      sop: "Baca SOP",
      assessment: "Mulai asesmen",
    } as Record<string, string>,
    competencies: "Status ringkasan",
    requiredCourses: "Penugasan selesai",
    sopConfirmations: "SOP menunggu konfirmasi",
    assessments: "Asesmen dikerjakan",
    averageScore: "Rata-rata nilai",
    certificatesHeading: "Sertifikat aktif",
    certificatesCount: (n: number) => `${n} sertifikat aktif`,
    viewCertificates: "Lihat sertifikat",
    kpiProgress: "Progres Saya",
    kpiMandatory: "Tugas Wajib",
    kpiDeadline: "Tenggat Terdekat",
    kpiCertificates: "Sertifikat",
  },
  en: {
    pageTitle: "Dashboard",
    taskHeading: "Tasks to complete",
    taskCount: "tasks",
    loading: "Loading dashboard data...",
    emptyTasks: "No active tasks right now.",
    loadFailed: "Failed to load dashboard data from server.",
    learningPathHeading: "Active learning paths",
    noPath: "No active learning paths yet.",
    itemsCount: (count: number) => `${count} learning items`,
    stepStatus: {
      done: "Complete",
      current: "Active",
      locked: "Pending",
    },
    types: {
      course: "Course",
      sop: "SOP",
      assessment: "Assessment",
    } as Record<string, string>,
    statuses: {
      overdue: "Overdue",
      assigned: "Assigned",
      in_progress: "In progress",
      completed: "Completed",
    } as Record<string, string>,
    actions: {
      course: "Open course",
      sop: "Read SOP",
      assessment: "Start assessment",
    } as Record<string, string>,
    kpiProgress: "My Progress",
    kpiMandatory: "Mandatory Tasks",
    kpiDeadline: "Upcoming Deadline",
    kpiCertificates: "Certificates",
    competencies: "Summary status",
    requiredCourses: "Assignments completed",
    sopConfirmations: "SOP pending acks",
    assessments: "Assessments taken",
    averageScore: "Average score",
    certificatesHeading: "Active certificates",
    certificatesCount: (n: number) => `${n} active certificates`,
    viewCertificates: "View certificates",
  },
} as const;

export default function Dashboard() {
  const router = useRouter();
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [stats, setStats] = useState<PersonalStats | null>(null);
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [sopPending, setSopPending] = useState<SopAssignment[]>([]);
  const [paths, setPaths] = useState<PathRow[]>([]);
  const [nowTs, setNowTs] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState("");

  useEffect(() => {
    setNowTs(Date.now());
    setLoading(true);
    Promise.all([
      dashboardService.getStats(),
      learningPathService.getLearningAssignments({ per_page: 20 }).catch(() => ({ data: [] })),
      sopService.getMyAssignments().catch(() => ({ data: [] })),
      learningPathService.getLearningPaths({ is_active: true, per_page: 6 }).catch(() => ({ data: [] })),
    ])
      .then(([statsRes, assignRes, sopRes, pathRes]) => {
        setStats(statsRes?.data ?? null);
        setAssignments(assignRes?.data ?? []);
        setSopPending(sopRes?.data ?? []);
        setPaths(pathRes?.data ?? []);
      })
      .catch((err) => {
        setActionNotice(getApiErrorMessage(err, copy.loadFailed));
      })
      .finally(() => {
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const formatDate = (date?: string | null) =>
    date
      ? new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        }).format(new Date(date))
      : "—";

  const combinedTasks = [
    ...sopPending.map((s) => ({
      id: `sop-${s.assignment_id}`,
      title: s.title,
      detail: `${s.sop_code} v${s.version_number}`,
      type: "sop",
      status: s.status || "assigned",
      due: s.due_at,
      overdue: nowTs > 0 && s.due_at ? new Date(s.due_at).getTime() < nowTs : false,
      href: "/sop",
    })),
    ...assignments
      .filter((a) => a.item_type !== "sop")
      .map((a) => {
        const lp = a.learning_path ?? a.learningPath;
        const type = a.item_type || "course";
        return {
          id: a.id,
          title: (locale === "en" ? lp?.title_en : lp?.title_id) || copy.types[type] || type,
          detail: a.is_mandatory ? copy.statuses.assigned : "",
          type,
          status: a.status,
          due: a.due_at ?? null,
          overdue:
            a.status === "overdue" ||
            (nowTs > 0 && a.due_at ? new Date(a.due_at).getTime() < nowTs && a.status !== "completed" : false),
          href: type === "assessment" ? "/assessments" : "/learning",
        };
      }),
  ];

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
                <dt className="text-xs text-text-secondary">{copy.requiredCourses}</dt>
                <dd className="mt-1 text-sm font-semibold">
                  {stats ? `${stats.assignments_completed} / ${stats.assignments_total}` : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-text-secondary">{copy.sopConfirmations}</dt>
                <dd className="mt-1 text-sm font-semibold">
                  {stats ? stats.pending_sop_acks : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-text-secondary">{copy.assessments}</dt>
                <dd className="mt-1 text-sm font-semibold">
                  {stats ? stats.assessments_taken : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-text-secondary">{copy.averageScore}</dt>
                <dd className="mt-1 text-sm font-semibold">
                  {stats ? stats.average_score : "—"}
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="certificates-heading" className="mt-6 border-t border-border-default pt-6">
            <h2 className="text-base font-semibold" id="certificates-heading">
              {copy.certificatesHeading}
            </h2>
            <p className="mt-3 text-sm font-semibold">
              {copy.certificatesCount(stats?.certificates_active ?? 0)}
            </p>
            <button
              className="mt-4 text-sm text-action-link hover:underline"
              onClick={() => router.push("/certificates")}
              type="button"
            >
              {copy.viewCertificates}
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
      <div className="mb-6 space-y-6">
        <DashboardKpiGrid
          items={[
            { label: copy.kpiProgress, value: stats ? `${stats.learning_completion_percent ?? 0}%` : "—" },
            { label: copy.kpiMandatory, value: stats ? (stats.mandatory_tasks_pending ?? 0) : "—" },
            { label: copy.kpiDeadline, value: stats ? (stats.upcoming_deadlines ?? 0) : "—" },
            { label: copy.kpiCertificates, value: stats ? stats.certificates_active : "—" },
          ]}
        />
        <DashboardWireframePanels
          attention={stats?.tasks_requiring_attention}
          locale={locale}
          performance={stats?.learning_performance ?? []}
          recent={stats?.recent_activities ?? []}
        />
      </div>

      <section aria-labelledby="tasks-heading">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold" id="tasks-heading">
            {copy.taskHeading}
          </h2>
          <span className="text-sm text-text-secondary">
            {combinedTasks.length} {copy.taskCount}
          </span>
        </div>

        {loading ? (
          <p className="py-6 text-sm text-text-secondary">{copy.loading}</p>
        ) : combinedTasks.length === 0 ? (
          <EmptyState message={copy.emptyTasks} />
        ) : (
          <div className="divide-y divide-border-default">
            {combinedTasks.map((task) => (
              <article
                className="grid gap-2 py-3.5 xl:grid-cols-[minmax(0,1fr)_80px_106px_108px_116px] xl:items-center xl:gap-3"
                key={task.id}
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-medium leading-5">{task.title}</h3>
                  {task.detail && (
                    <p className="mt-1 text-xs text-text-secondary">{task.detail}</p>
                  )}
                </div>
                <span className="text-sm text-text-secondary">
                  {copy.types[task.type] ?? task.type}
                </span>
                <span
                  className={`inline-flex min-w-[92px] justify-center rounded-sm px-2 py-1 text-xs ${
                    task.overdue
                      ? "bg-[#FEE2E2] text-[#B91C1C]"
                      : task.status === "completed"
                        ? "bg-[#DCFCE7] text-[#15803D]"
                        : "bg-[#F3F4F6] text-text-secondary"
                  }`}
                >
                  {task.overdue ? copy.statuses.overdue : copy.statuses[task.status] ?? task.status}
                </span>
                <span className="text-sm text-text-secondary">{formatDate(task.due)}</span>
                <button
                  className="justify-self-start text-sm text-action-link hover:underline xl:justify-self-end"
                  onClick={() => router.push(task.href)}
                  type="button"
                >
                  {copy.actions[task.type] ?? copy.actions.course}
                </button>
              </article>
            ))}
          </div>
        )}

        {actionNotice && <Toast message={actionNotice} type="warning" onClose={() => setActionNotice("")} />}
      </section>

      <section aria-labelledby="learning-path-heading" className="mt-7">
        <h2 className="text-base font-semibold" id="learning-path-heading">
          {copy.learningPathHeading}
        </h2>
        {paths.length === 0 ? (
          <p className="mt-2 text-sm text-text-secondary">{copy.noPath}</p>
        ) : (
          <ol className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {paths.map((path, idx) => {
              const StepIcon = path.is_active ? (idx === 0 ? Play : Check) : LockKeyhole;
              return (
                <li className="flex min-w-0 items-start gap-3 border border-border-default p-3" key={path.id}>
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-surface-selected text-brand-navy">
                    <StepIcon aria-hidden="true" className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-text-primary">{path.title}</span>
                    <span className="mt-1 block text-xs text-text-secondary">
                      {copy.itemsCount(path.items_count ?? 0)}
                    </span>
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </EmployeeShell>
  );
}
