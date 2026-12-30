"use client";

import { useEffect, useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";
import { ModalForm } from "@/components/ui/modal-form";
import { courseService } from "@/lib/courseService";
import { getApiErrorMessage } from "@/lib/api";

interface CourseRow {
  id: string;
  code: string;
  title: string;
  description?: string;
  is_mandatory?: boolean;
  status: string;
  lessons_count?: number;
}

interface ProgressRow {
  course_id: string;
  progress_percentage?: number;
  completed_lessons?: number;
  status?: string;
}

interface MaterialRow {
  id: string;
  original_name?: string;
  external_url?: string | null;
  download_url?: string | null;
  mime_type?: string | null;
}

interface LessonRow {
  id: string;
  sequence_order: number;
  title: string;
  content_type?: string;
  materials?: MaterialRow[];
}

const translations = {
  id: {
    pageTitle: "Pembelajaran Saya",
    subtitle: "Daftar pembelajaran yang perlu Anda selesaikan.",
    progress: (percent: number, completed: number, total: number) =>
      `Progres ${percent}% · ${completed} dari ${total} modul`,
    mandatory: "Wajib",
    optional: "Opsional",
    continue: "Buka Kursus",
    loading: "Memuat kursus...",
    empty: "Belum ada kursus yang tersedia.",
    loadFailed: "Gagal memuat daftar kursus.",
    lessonDone: "Pelajaran berhasil ditandai selesai.",
    completeLesson: "Tandai selesai",
    completedBadge: "Selesai",
    openMaterial: "Buka materi",
    noMaterials: "Belum ada berkas/tautan materi.",
    noLessons: "Kursus ini belum memiliki pelajaran.",
  },
  en: {
    pageTitle: "My Learning",
    subtitle: "A list of learning courses you need to complete.",
    progress: (percent: number, completed: number, total: number) =>
      `${percent}% complete · ${completed} of ${total} modules`,
    mandatory: "Required",
    optional: "Optional",
    continue: "Open Course",
    loading: "Loading courses...",
    empty: "No courses available yet.",
    loadFailed: "Failed to load courses.",
    lessonDone: "Lesson marked as completed.",
    completeLesson: "Mark complete",
    completedBadge: "Completed",
    openMaterial: "Open material",
    noMaterials: "No material files/links attached yet.",
    noLessons: "This course has no lessons yet.",
  },
} as const;

export default function LearningPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [progressMap, setProgressMap] = useState<Map<string, ProgressRow>>(new Map());
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("warning");
  const [activeCourse, setActiveCourse] = useState<{ course: CourseRow; lessons: LessonRow[] } | null>(null);
  const copy = translations[locale];

  const loadData = () => {
    setLoading(true);
    Promise.all([
      courseService.getCourses({ status: "published", per_page: 50 }),
      courseService.getMyProgress().catch(() => ({ data: [] })),
      courseService.getMyLessonProgress({ per_page: 100 }).catch(() => ({ data: [] })),
    ])
      .then(([coursesRes, progRes, lessonProgRes]) => {
        const list: CourseRow[] = coursesRes?.data ?? [];
        setCourses(list);
        const map = new Map<string, ProgressRow>();
        for (const p of progRes?.data ?? []) {
          map.set(p.course_id, p);
        }
        setProgressMap(map);

        const doneSet = new Set<string>();
        for (const lp of lessonProgRes?.data ?? []) {
          if (lp.is_completed && lp.lesson_id) {
            doneSet.add(lp.lesson_id);
          }
        }
        setCompletedLessonIds(doneSet);

        if (typeof window !== "undefined") {
          const targetId = new URLSearchParams(window.location.search).get("course_id");
          if (targetId) {
            const matched = list.find((c) => c.id === targetId);
            if (matched) {
              void openCourse(matched);
            }
          }
        }
      })
      .catch((err) => {
        setCourses([]);
        setNoticeType("warning");
        setActionNotice(getApiErrorMessage(err, copy.loadFailed));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const openCourse = async (course: CourseRow) => {
    try {
      const [detailRes] = await Promise.all([
        courseService.getCourse(course.id),
        courseService.startCourseProgress(course.id).catch(() => null),
      ]);
      const rawLessons: LessonRow[] = detailRes?.data?.lessons ?? [];
      const lessonsWithMaterials = await Promise.all(
        rawLessons.map(async (lesson) => {
          try {
            const mats = await courseService.getMaterials(lesson.id);
            return { ...lesson, materials: mats?.data ?? [] };
          } catch {
            return { ...lesson, materials: [] };
          }
        })
      );
      setActiveCourse({ course, lessons: lessonsWithMaterials });
    } catch (err) {
      setNoticeType("warning");
      setActionNotice(getApiErrorMessage(err, copy.loadFailed));
    }
  };

  const completeLesson = async (lessonId: string) => {
    try {
      await courseService.completeLesson(lessonId);
      setCompletedLessonIds((prev) => new Set(prev).add(lessonId));
      setNoticeType("success");
      setActionNotice(copy.lessonDone);
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setActionNotice(getApiErrorMessage(err, copy.loadFailed));
    }
  };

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

      {loading ? (
        <p className="mt-7 text-sm text-text-secondary">{copy.loading}</p>
      ) : courses.length === 0 ? (
        <div className="mt-7">
          <EmptyState message={copy.empty} />
        </div>
      ) : (
        <ul className="mt-7">
          {courses.map((course) => {
            const prog = progressMap.get(course.id);
            const pct = Math.round(Number(prog?.progress_percentage ?? 0));
            const totalLessons = course.lessons_count ?? 0;
            const completed = prog?.completed_lessons ?? Math.round((pct / 100) * totalLessons);
            return (
              <li
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 border-b border-border-default py-5 lg:grid-cols-[minmax(0,1fr)_88px_112px] lg:gap-x-6"
                key={course.id}
              >
                <div className="min-w-0">
                  <h2 className="text-sm font-semibold leading-5 text-text-primary">
                    {course.title}
                  </h2>
                  <p className="mt-1 text-xs leading-[18px] text-text-secondary">
                    {copy.progress(pct, completed, totalLessons)}
                  </p>
                  <div
                    aria-valuemax={100}
                    aria-valuemin={0}
                    aria-valuenow={pct}
                    className="mt-2 h-1 w-full overflow-hidden rounded-sm bg-[#E5E7EB]"
                    role="progressbar"
                  >
                    <div className="h-full bg-brand-navy" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <span className="justify-self-end rounded-sm bg-[#F3F4F6] px-2 py-1 text-xs leading-[18px] text-text-secondary lg:justify-self-center">
                  {course.is_mandatory ? copy.mandatory : copy.optional}
                </span>

                <button
                  className="col-start-2 justify-self-end text-sm text-action-link hover:underline lg:col-start-auto"
                  onClick={() => openCourse(course)}
                  type="button"
                >
                  {copy.continue}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {activeCourse && (
        <ModalForm
          title={activeCourse.course.title}
          isOpen={!!activeCourse}
          onClose={() => setActiveCourse(null)}
          onSubmit={() => setActiveCourse(null)}
        >
          {activeCourse.lessons.length === 0 ? (
            <p className="text-sm text-text-secondary">{copy.noLessons}</p>
          ) : (
            <ul className="divide-y divide-border-default">
              {activeCourse.lessons.map((lesson) => {
                const isDone = completedLessonIds.has(lesson.id);
                const mats = lesson.materials ?? [];
                return (
                  <li key={lesson.id} className="py-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-medium text-text-primary">
                          {lesson.sequence_order}. {lesson.title}
                        </p>
                        <p className="text-xs text-text-secondary">{lesson.content_type || "lesson"}</p>
                      </div>
                      {isDone ? (
                        <span className="rounded-sm bg-[#DCFCE7] px-2 py-0.5 text-xs font-medium text-[#15803D]">
                          {copy.completedBadge}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => completeLesson(lesson.id)}
                          className="text-xs text-action-link hover:underline"
                        >
                          {copy.completeLesson}
                        </button>
                      )}
                    </div>
                    {mats.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {mats.map((m) => {
                          const href = m.external_url || m.download_url;
                          if (!href) return null;
                          return (
                            <a
                              key={m.id}
                              href={href}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center rounded-sm border border-border-default bg-[#F9FAFB] px-2.5 py-1 text-xs text-action-link hover:underline"
                            >
                              {m.original_name || copy.openMaterial}
                            </a>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-1 text-xs text-text-secondary">{copy.noMaterials}</p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </ModalForm>
      )}

      {actionNotice && <Toast message={actionNotice} type={noticeType} onClose={() => setActionNotice("")} />}
    </EmployeeShell>
  );
}
