"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";
import { courseService } from "@/lib/courseService";
import { getApiErrorMessage } from "@/lib/api";

interface OptionalCourse {
  id: string;
  code: string;
  title: string;
  description?: string;
  lessons_count?: number;
}

const translations = {
  id: {
    pageTitle: "Pembelajaran Opsional",
    subtitle: "Pelatihan tambahan untuk pengembangan Anda.",
    search: "Cari kursus...",
    progress: (pct: number) => `Progres ${pct}%`,
    modules: (n: number) => `${n} modul`,
    start: "Mulai",
    continueLabel: "Lanjutkan",
    reviewLabel: "Buka lagi",
    loading: "Memuat kursus opsional...",
    empty: "Belum ada pembelajaran opsional yang tersedia.",
    loadFailed: "Gagal memuat pembelajaran opsional.",
  },
  en: {
    pageTitle: "Optional Learning",
    subtitle: "Additional training for your development.",
    search: "Search courses...",
    progress: (pct: number) => `${pct}% complete`,
    modules: (n: number) => `${n} modules`,
    start: "Start",
    continueLabel: "Continue",
    reviewLabel: "Review",
    loading: "Loading optional courses...",
    empty: "No optional courses available yet.",
    loadFailed: "Failed to load optional courses.",
  },
} as const;

export default function OptionalLearningPage() {
  const router = useRouter();
  const { locale, setLocale } = useEmployeeLocale();
  const [courses, setCourses] = useState<OptionalCourse[]>([]);
  const [progressMap, setProgressMap] = useState<Map<string, number>>(new Map());
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState("");
  const copy = translations[locale];

  useEffect(() => {
    setLoading(true);
    Promise.all([
      courseService.getCourses({ status: "published", mandatory: 0, per_page: 50 }),
      courseService.getMyProgress().catch(() => ({ data: [] })),
    ])
      .then(([coursesRes, progRes]) => {
        setCourses(coursesRes?.data ?? []);
        const map = new Map<string, number>();
        for (const p of progRes?.data ?? []) {
          map.set(p.course_id, Math.round(Number(p.progress_percentage ?? 0)));
        }
        setProgressMap(map);
      })
      .catch((err) => {
        setCourses([]);
        setActionNotice(getApiErrorMessage(err, copy.loadFailed));
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const filtered = courses.filter((c) => {
    const q = search.toLowerCase();
    return (c.title ?? "").toLowerCase().includes(q) || (c.code ?? "").toLowerCase().includes(q);
  });

  const handleStart = (course: OptionalCourse) => {
    router.push(`/learning?course_id=${course.id}`);
  };

  return (
    <EmployeeShell
      activePage="optional"
      locale={locale}
      onLocaleChange={(nextLocale) => {
        setLocale(nextLocale);
        setActionNotice("");
      }}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <input
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder={copy.search}
        className="mt-6 h-10 w-full max-w-xs rounded-md border border-border-default bg-white px-3 text-sm text-text-primary outline-none focus:border-brand-navy"
      />

      {loading ? (
        <p className="mt-6 text-sm text-text-secondary">{copy.loading}</p>
      ) : filtered.length > 0 ? (
        <ul className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((course) => {
            const pct = progressMap.get(course.id) ?? 0;
            return (
              <li className="min-h-[200px] rounded-md border border-border-default p-6" key={course.id}>
                <p className="text-xs text-text-secondary">{course.code}</p>
                <h2 className="mt-1 text-sm font-semibold leading-5 text-text-primary">
                  {course.title}
                </h2>
                <p className="mt-1 text-xs text-text-secondary">
                  {copy.modules(course.lessons_count ?? 0)}
                </p>
                <p className="mt-4 text-sm leading-5 text-text-secondary">{copy.progress(pct)}</p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-sm bg-[#E5E7EB]">
                  <span className="block h-full bg-brand-navy" style={{ width: `${pct}%` }} />
                </div>
                <button
                  className="mt-6 h-9 min-w-44 rounded-sm bg-brand-navy px-3 text-left text-sm font-medium text-white hover:bg-brand-sidebar"
                  onClick={() => handleStart(course)}
                  type="button"
                >
                  {pct >= 100 ? copy.reviewLabel : pct > 0 ? copy.continueLabel : copy.start}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-6">
          <EmptyState message={copy.empty} />
        </div>
      )}

      {actionNotice && <Toast message={actionNotice} type="warning" onClose={() => setActionNotice("")} />}
    </EmployeeShell>
  );
}
