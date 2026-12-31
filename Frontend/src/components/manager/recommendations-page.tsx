"use client";

import { useEffect, useState } from "react";
import { ManagerShell } from "./manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { competencyService } from "@/lib/competencyService";
import { learningPathService } from "@/lib/learningPathService";
import { courseService } from "@/lib/courseService";
import { getApiErrorMessage } from "@/lib/api";
import { useSubmitLock } from "@/lib/useSubmitLock";

interface GapEmp {
  employee_id: string;
  full_name: string;
  gap: number;
  readiness_percent: number;
}

interface CourseOpt {
  id: string;
  title: string;
}

const translations = {
  id: {
    pageTitle: "Rekomendasi Pelatihan",
    subtitle: "Tugaskan pelatihan untuk menutup kesenjangan kompetensi tim.",
    emp: "Karyawan",
    gap: "Jumlah Gap",
    readiness: "Kesiapan",
    course: "Kursus",
    action: "Tugaskan",
    empty: "Tidak ada rekomendasi gap kompetensi saat ini.",
    loading: "Memuat rekomendasi...",
    assigned: "Penugasan berhasil dibuat.",
    failed: "Gagal membuat penugasan.",
  },
  en: {
    pageTitle: "Recommendations",
    subtitle: "Assign training to close team competency gaps.",
    emp: "Employee",
    gap: "Gap Count",
    readiness: "Readiness",
    course: "Course",
    action: "Assign",
    empty: "No competency gap recommendations right now.",
    loading: "Loading recommendations...",
    assigned: "Assignment created successfully.",
    failed: "Failed to create assignment.",
  },
} as const;

export default function ManagerRecommendationsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [gaps, setGaps] = useState<GapEmp[]>([]);
  const [courses, setCourses] = useState<CourseOpt[]>([]);
  const [selectedCourse, setSelectedCourse] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");
  const { locked, run } = useSubmitLock();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      competencyService.getGapSummary().catch(() => ({ data: { employees: [] } })),
      courseService.getCourses({ per_page: 50 }).catch(() => ({ data: [] })),
    ])
      .then(([gRes, cRes]) => {
        setGaps((gRes?.data?.employees ?? []).filter((e: GapEmp) => e.gap > 0));
        const list = cRes?.data ?? [];
        setCourses(list);
        if (list[0]) setSelectedCourse(list[0].id);
      })
      .finally(() => setLoading(false));
  }, [locale]);

  const handleAssign = async (empId: string) => {
    try {
      await learningPathService.createAssignment({
        employee_id: empId,
        assignment_source: "manual",
        item_type: "course",
        item_id: selectedCourse || null,
        is_mandatory: true,
      });
      setNoticeType("success");
      setNotice(copy.assigned);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  return (
    <ManagerShell activePage="recommendations" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>
        {courses.length > 0 && (
          <label className="block max-w-xs text-xs font-semibold text-text-secondary">
            {copy.course}
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="mt-1 h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm font-normal text-text-primary"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>
        )}

        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : gaps.length === 0 ? (
          <EmptyState message={copy.empty} />
        ) : (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[650px] border-collapse text-left text-sm">
              <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                <tr>
                  <th className="p-3">{copy.emp}</th>
                  <th className="p-3">{copy.gap}</th>
                  <th className="p-3">{copy.readiness}</th>
                  <th className="p-3">{copy.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {gaps.map((g) => (
                  <tr key={g.employee_id}>
                    <td className="p-3 font-medium">{g.full_name}</td>
                    <td className="p-3 text-red-600">{g.gap}</td>
                    <td className="p-3">{g.readiness_percent}%</td>
                    <td className="p-3">
                      <button
                        type="button"
                        onClick={() => void run(() => handleAssign(g.employee_id))}
                        disabled={locked}
                        className="text-action-link hover:underline disabled:opacity-50"
                      >
                        {copy.action}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </ManagerShell>
  );
}
