"use client";

import type { EmployeeLocale } from "@/lib/employee-locale";

export interface DepartmentPerf {
  department: string;
  completion_percent: number;
}

export interface TasksAttention {
  sop_revision_pending: number;
  overdue_mandatory_training: number;
  practical_evaluation_pending: number;
}

export interface RecentActivityItem {
  id: string;
  title: string;
  status: string;
  employee_name: string;
  due_at?: string | null;
}

const copyByLocale = {
  id: {
    perfTitle: "Performa pembelajaran",
    emptyPerf: "Belum ada data departemen.",
    attentionTitle: "Tugas yang perlu perhatian",
    sopRevision: "Konfirmasi revisi SOP",
    overdueTraining: "Pelatihan wajib terlambat",
    practicalEval: "Evaluasi praktik menunggu",
    employeesCount: (n: number) => `${String(n).padStart(2, "0")} karyawan`,
    recentTitle: "Aktivitas terbaru / penugasan belajar",
    emptyRecent: "Belum ada aktivitas penugasan belajar terbaru.",
    statuses: {
      assigned: "Ditugaskan",
      in_progress: "Berjalan",
      overdue: "Terlambat",
      completed: "Selesai",
    } as Record<string, string>,
  },
  en: {
    perfTitle: "Learning performance",
    emptyPerf: "No department performance data yet.",
    attentionTitle: "Tasks requiring attention",
    sopRevision: "SOP revision acknowledgement",
    overdueTraining: "Overdue mandatory training",
    practicalEval: "Practical evaluation pending",
    employeesCount: (n: number) => `${String(n).padStart(2, "0")} employees`,
    recentTitle: "Recent activity / learning assignments",
    emptyRecent: "No recent learning assignments yet.",
    statuses: {
      assigned: "Assigned",
      in_progress: "In progress",
      overdue: "Overdue",
      completed: "Completed",
    } as Record<string, string>,
  },
} as const;

export function DashboardKpiGrid({ items }: { items: Array<{ label: string; value: string | number }> }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-md border border-border-default bg-white p-5">
          <p className="text-xs font-medium text-text-secondary">{item.label}</p>
          <p className="mt-2 text-2xl font-bold text-[#2563EB]">{item.value}</p>
        </div>
      ))}
    </div>
  );
}

export function DashboardWireframePanels({
  locale,
  performance,
  attention,
  recent,
}: {
  locale: EmployeeLocale;
  performance: DepartmentPerf[];
  attention?: TasksAttention | null;
  recent: RecentActivityItem[];
}) {
  const copy = copyByLocale[locale];

  const statusColor = (status: string) => {
    if (status === "completed") return "text-emerald-600";
    if (status === "overdue") return "text-red-600";
    return "text-amber-600";
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Panel Kiri: Learning performance */}
        <section className="rounded-md border border-border-default bg-white p-5">
          <h2 className="text-base font-semibold text-text-primary">{copy.perfTitle}</h2>
          {performance.length === 0 ? (
            <p className="mt-4 text-sm text-text-secondary">{copy.emptyPerf}</p>
          ) : (
            <div className="mt-4 space-y-3.5">
              {performance.map((p) => (
                <div key={p.department} className="grid grid-cols-[minmax(90px,130px)_1fr_44px] items-center gap-3 text-sm">
                  <span className="truncate text-text-secondary">{p.department}</span>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#EAF1FC]">
                    <div
                      className="h-full rounded-full bg-[#2563EB] transition-all"
                      style={{ width: `${Math.min(100, Math.max(0, p.completion_percent))}%` }}
                    />
                  </div>
                  <span className="text-right text-xs font-semibold text-text-primary">{p.completion_percent}%</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Panel Kanan: Tasks requiring attention */}
        <section className="rounded-md border border-border-default bg-white p-5">
          <h2 className="text-base font-semibold text-text-primary">{copy.attentionTitle}</h2>
          <ul className="mt-4 space-y-3.5">
            <li className="flex items-start gap-3">
              <span className="mt-1 size-3 shrink-0 rounded-full bg-amber-500" />
              <div>
                <p className="text-sm font-semibold text-text-primary">{copy.sopRevision}</p>
                <p className="text-xs text-text-secondary">{copy.employeesCount(attention?.sop_revision_pending ?? 0)}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-1 size-3 shrink-0 rounded-full bg-red-500" />
              <div>
                <p className="text-sm font-semibold text-text-primary">{copy.overdueTraining}</p>
                <p className="text-xs text-text-secondary">{copy.employeesCount(attention?.overdue_mandatory_training ?? 0)}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-1 size-3 shrink-0 rounded-full bg-[#2563EB]" />
              <div>
                <p className="text-sm font-semibold text-text-primary">{copy.practicalEval}</p>
                <p className="text-xs text-text-secondary">{copy.employeesCount(attention?.practical_evaluation_pending ?? 0)}</p>
              </div>
            </li>
          </ul>
        </section>
      </div>

      {/* Panel Bawah: Recent activity / learning assignments */}
      <section className="rounded-md border border-border-default bg-white p-5">
        <h2 className="text-base font-semibold text-text-primary">{copy.recentTitle}</h2>
        {recent.length === 0 ? (
          <p className="mt-4 text-sm text-text-secondary">{copy.emptyRecent}</p>
        ) : (
          <div className="mt-4 divide-y divide-border-default">
            {recent.map((item) => (
              <div key={item.id} className="grid grid-cols-1 gap-1 py-3 text-sm sm:grid-cols-[1fr_140px_180px] sm:items-center">
                <span className="font-medium text-text-primary">{item.title}</span>
                <span className={`text-xs font-medium ${statusColor(item.status)}`}>
                  {copy.statuses[item.status] ?? item.status}
                </span>
                <span className="text-xs text-text-secondary sm:text-right">{item.employee_name}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
