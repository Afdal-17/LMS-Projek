"use client";

import { useEffect, useState } from "react";
import { ManagerShell } from "./manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { learningPathService } from "@/lib/learningPathService";
import { courseService } from "@/lib/courseService";
import { sopService } from "@/lib/sopService";
import { assessmentService } from "@/lib/assessmentService";
import { getApiErrorMessage } from "@/lib/api";

interface AssignmentRow {
  id: string;
  item_id?: string;
  item_type?: string;
  status: string;
  due_at?: string | null;
  employee?: { id?: string; full_name?: string } | null;
  learning_path?: { id?: string; title_id?: string; title_en?: string } | null;
}

const translations = {
  id: {
    pageTitle: "Pantau Pembelajaran",
    subtitle: "Pantau status penugasan belajar anggota tim.",
    emp: "Karyawan",
    item: "Materi / Program",
    type: "Jenis",
    status: "Status",
    due: "Tenggat",
    types: {
      course: "Kursus",
      sop: "SOP",
      assessment: "Asesmen",
      learning_path: "Jalur Belajar",
    } as Record<string, string>,
    statuses: {
      assigned: "Ditugaskan",
      in_progress: "Berjalan",
      completed: "Selesai",
      overdue: "Terlambat",
    } as Record<string, string>,
    empty: "Belum ada penugasan belajar untuk tim Anda.",
    loading: "Memuat progres belajar...",
    loadFailed: "Gagal memuat penugasan belajar tim.",
  },
  en: {
    pageTitle: "Learning Monitoring",
    subtitle: "Monitor your team members' learning assignments.",
    emp: "Employee",
    item: "Item / Program",
    type: "Type",
    status: "Status",
    due: "Due Date",
    types: {
      course: "Course",
      sop: "SOP",
      assessment: "Assessment",
      learning_path: "Learning Path",
    } as Record<string, string>,
    statuses: {
      assigned: "Assigned",
      in_progress: "In progress",
      completed: "Completed",
      overdue: "Overdue",
    } as Record<string, string>,
    empty: "No learning assignments found for your team.",
    loading: "Loading learning progress...",
    loadFailed: "Failed to load team learning assignments.",
  },
} as const;

export default function LearningMonitoringPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [rows, setRows] = useState<AssignmentRow[]>([]);
  const [titleMap, setTitleMap] = useState<Map<string, string>>(new Map());
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setLoading(true);
    Promise.all([
      learningPathService.getLearningAssignments({ per_page: 50 }),
      courseService.getCourses({ per_page: 100 }).catch(() => ({ data: [] })),
      sopService.getSops().catch(() => ({ data: [] })),
      assessmentService.getAssessments({ per_page: 100 }).catch(() => ({ data: [] })),
    ])
      .then(([aRes, cRes, sRes, asRes]) => {
        const titles = new Map<string, string>();
        for (const c of cRes?.data ?? []) titles.set(c.id, c.title || c.code || c.id);
        for (const s of sRes?.data ?? []) {
          titles.set(s.id, s.title || s.sop_code || s.id);
          if (s.current_version?.id) titles.set(s.current_version.id, s.title || s.sop_code || s.id);
        }
        for (const a of asRes?.data ?? []) {
          titles.set(a.id, (locale === "en" ? a.title_en || a.title_id : a.title_id) || a.code || a.id);
        }
        setTitleMap(titles);
        setRows(aRes?.data ?? []);
      })
      .catch((err) => setNotice(getApiErrorMessage(err, copy.loadFailed)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  return (
    <ManagerShell activePage="learning" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>
        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : rows.length === 0 ? (
          <EmptyState message={copy.empty} />
        ) : (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[700px] border-collapse text-left text-sm">
              <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                <tr>
                  <th className="p-3">{copy.emp}</th>
                  <th className="p-3">{copy.item}</th>
                  <th className="p-3">{copy.type}</th>
                  <th className="p-3">{copy.status}</th>
                  <th className="p-3">{copy.due}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {rows.map((r) => {
                  const lpTitle =
                    locale === "en"
                      ? r.learning_path?.title_en || r.learning_path?.title_id
                      : r.learning_path?.title_id || r.learning_path?.title_en;
                  const itemTitle = (r.item_id && titleMap.get(r.item_id)) || lpTitle || "—";
                  const itemTypeKey = r.item_type || "learning_path";
                  return (
                    <tr key={r.id}>
                      <td className="p-3 font-medium">{r.employee?.full_name || "—"}</td>
                      <td className="p-3">{itemTitle}</td>
                      <td className="p-3 text-text-secondary">{copy.types[itemTypeKey] ?? itemTypeKey}</td>
                      <td className="p-3">
                        <span
                          className={`rounded-sm px-2 py-0.5 text-xs ${
                            r.status === "completed"
                              ? "bg-emerald-50 text-emerald-700"
                              : r.status === "overdue"
                                ? "bg-red-50 text-red-700"
                                : r.status === "in_progress"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-[#F3F4F6] text-text-secondary"
                          }`}
                        >
                          {copy.statuses[r.status] ?? r.status}
                        </span>
                      </td>
                      <td className="p-3 text-text-secondary">{r.due_at ? new Date(r.due_at).toLocaleDateString() : "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </ManagerShell>
  );
}
