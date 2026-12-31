"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";
import { courseService } from "@/lib/courseService";
import { learningPathService } from "@/lib/learningPathService";
import { getApiErrorMessage } from "@/lib/api";

interface MandatoryCourse {
  id: string;
  code: string;
  title: string;
  status: string;
  lessons_count?: number;
}

const translations = {
  id: {
    pageTitle: "Pembelajaran Wajib",
    subtitle: "Pelatihan wajib yang harus Anda selesaikan.",
    code: "Kode",
    title: "Judul",
    lessons: "Modul",
    progress: "Progres",
    dueDate: "Tenggat",
    status: "Status",
    action: "Aksi",
    inProgress: "Berjalan",
    complete: "Selesai",
    notStarted: "Belum mulai",
    open: "Buka",
    loading: "Memuat pelatihan wajib...",
    empty: "Belum ada pelatihan wajib saat ini.",
    loadFailed: "Gagal memuat pelatihan wajib.",
  },
  en: {
    pageTitle: "Mandatory Learning",
    subtitle: "Required training that you need to complete.",
    code: "Code",
    title: "Title",
    lessons: "Modules",
    progress: "Progress",
    dueDate: "Due Date",
    status: "Status",
    action: "Action",
    inProgress: "In progress",
    complete: "Complete",
    notStarted: "Not started",
    open: "Open",
    loading: "Loading mandatory training...",
    empty: "No mandatory training available right now.",
    loadFailed: "Failed to load mandatory training.",
  },
} as const;

export default function MandatoryLearningPage() {
  const router = useRouter();
  const { locale, setLocale } = useEmployeeLocale();
  const [courses, setCourses] = useState<MandatoryCourse[]>([]);
  const [progressMap, setProgressMap] = useState<Map<string, number>>(new Map());
  const [dueMap, setDueMap] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState("");
  const copy = translations[locale];

  useEffect(() => {
    setLoading(true);
    Promise.all([
      courseService.getCourses({ status: "published", mandatory: 1, per_page: 50 }),
      courseService.getMyProgress().catch(() => ({ data: [] })),
      learningPathService.getLearningAssignments({ per_page: 100 }).catch(() => ({ data: [] })),
    ])
      .then(([coursesRes, progRes, assignRes]) => {
        setCourses(coursesRes?.data ?? []);
        const map = new Map<string, number>();
        for (const p of progRes?.data ?? []) {
          map.set(p.course_id, Math.round(Number(p.progress_percentage ?? 0)));
        }
        setProgressMap(map);

        const dues = new Map<string, string>();
        for (const a of assignRes?.data ?? []) {
          if (a.item_type === "course" && a.item_id && a.due_at) {
            dues.set(a.item_id, a.due_at);
          }
        }
        setDueMap(dues);
      })
      .catch((err) => {
        setCourses([]);
        setActionNotice(getApiErrorMessage(err, copy.loadFailed));
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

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

      {loading ? (
        <p className="mt-7 text-sm text-text-secondary">{copy.loading}</p>
      ) : courses.length === 0 ? (
        <div className="mt-7">
          <EmptyState message={copy.empty} />
        </div>
      ) : (
        <div className="mt-7 overflow-x-auto">
          <table className="w-full min-w-[880px] table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[13%]" />
              <col className="w-[29%]" />
              <col className="w-[9%]" />
              <col className="w-[15%]" />
              <col className="w-[13%]" />
              <col className="w-[12%]" />
              <col className="w-[9%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-border-default text-sm text-text-secondary">
                <th className="pb-3 font-normal">{copy.code}</th>
                <th className="pb-3 font-normal">{copy.title}</th>
                <th className="pb-3 font-normal">{copy.lessons}</th>
                <th className="pb-3 font-normal">{copy.progress}</th>
                <th className="pb-3 font-normal">{copy.dueDate}</th>
                <th className="pb-3 font-normal">{copy.status}</th>
                <th className="pb-3 font-normal">{copy.action}</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => {
                const pct = progressMap.get(course.id) ?? 0;
                const due = dueMap.get(course.id);
                const statusLabel =
                  pct >= 100 ? copy.complete : pct > 0 ? copy.inProgress : copy.notStarted;
                return (
                  <tr className="h-20 border-b border-border-default" key={course.id}>
                    <td className="text-sm text-text-secondary">{course.code}</td>
                    <th className="pr-4 text-sm font-normal text-text-primary">{course.title}</th>
                    <td className="text-sm text-text-primary">{course.lessons_count ?? 0}</td>
                    <td className="pr-5">
                      <span className="mb-1 block text-xs text-text-secondary">{pct}%</span>
                      <span className="block h-1 w-full bg-[#E5E7EB]">
                        <span className="block h-full bg-brand-navy" style={{ width: `${pct}%` }} />
                      </span>
                    </td>
                    <td className="text-sm text-text-secondary">
                      {due
                        ? new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }).format(new Date(due))
                        : "—"}
                    </td>
                    <td>
                      <span
                        className={`inline-flex min-w-[76px] justify-center rounded-sm px-2 py-1 text-xs ${
                          pct >= 100 ? "bg-[#DCFCE7] text-[#15803D]" : "bg-[#F3F4F6] text-text-secondary"
                        }`}
                      >
                        {statusLabel}
                      </span>
                    </td>
                    <td>
                      <button
                        className="text-sm text-action-link hover:underline"
                        onClick={() => router.push(`/learning?course_id=${course.id}`)}
                        type="button"
                      >
                        {copy.open}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {actionNotice && <Toast message={actionNotice} type="warning" onClose={() => setActionNotice("")} />}
    </EmployeeShell>
  );
}
