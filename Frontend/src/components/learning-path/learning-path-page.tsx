"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LockKeyhole } from "lucide-react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { learningPathService } from "@/lib/learningPathService";
import { courseService } from "@/lib/courseService";
import { sopService } from "@/lib/sopService";
import { assessmentService } from "@/lib/assessmentService";
import { getApiErrorMessage } from "@/lib/api";

interface PathItem {
  id: string;
  sequence_order: number;
  item_type: string;
  item_id: string;
  is_mandatory: boolean;
  prerequisite_item_id?: string | null;
}

interface PathDetail {
  id: string;
  code: string;
  title: string;
  description?: string;
  is_active: boolean;
  items_count?: number;
  items?: PathItem[];
}

const translations = {
  id: {
    pageTitle: "Jalur Belajar",
    subtitle: "Urutan belajar yang disusun untuk posisi Anda.",
    loading: "Memuat jalur belajar...",
    empty: "Belum ada jalur belajar yang tersedia.",
    loadFailed: "Gagal memuat jalur belajar.",
    mandatory: "Wajib",
    optional: "Opsional",
    locked: "Terkunci",
    completed: "Selesai",
    open: "Buka",
    itemsLabel: (n: number) => `${n} item pembelajaran`,
    types: {
      course: "Kursus",
      sop: "SOP",
      assessment: "Asesmen",
    } as Record<string, string>,
  },
  en: {
    pageTitle: "Learning Path",
    subtitle: "A learning sequence designed for your position.",
    loading: "Loading learning paths...",
    empty: "No learning paths available yet.",
    loadFailed: "Failed to load learning paths.",
    mandatory: "Mandatory",
    optional: "Optional",
    locked: "Locked",
    completed: "Completed",
    open: "Open",
    itemsLabel: (n: number) => `${n} learning items`,
    types: {
      course: "Course",
      sop: "SOP",
      assessment: "Assessment",
    } as Record<string, string>,
  },
} as const;

export default function LearningPathPage() {
  const router = useRouter();
  const { locale, setLocale } = useEmployeeLocale();
  const [paths, setPaths] = useState<PathDetail[]>([]);
  const [titleMap, setTitleMap] = useState<Map<string, string>>(new Map());
  const [completedItemIds, setCompletedItemIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const copy = translations[locale];

  useEffect(() => {
    setLoading(true);
    Promise.all([
      learningPathService.getLearningPaths({ is_active: true, per_page: 20 }),
      courseService.getCourses({ per_page: 100 }).catch(() => ({ data: [] })),
      sopService.getSops({ status: "active" }).catch(() => ({ data: [] })),
      assessmentService.getAssessments({ per_page: 100 }).catch(() => ({ data: [] })),
      learningPathService.getLearningAssignments({ per_page: 100 }).catch(() => ({ data: [] })),
    ])
      .then(async ([res, cRes, sRes, aRes, assignRes]) => {
        const titles = new Map<string, string>();
        for (const c of cRes?.data ?? []) {
          titles.set(c.id, c.title || c.code || c.id);
        }
        for (const s of sRes?.data ?? []) {
          titles.set(s.id, s.title || s.sop_code || s.id);
          if (s.current_version?.id) {
            titles.set(s.current_version.id, s.title || s.sop_code || s.id);
          }
        }
        for (const a of aRes?.data ?? []) {
          titles.set(a.id, (locale === "en" ? a.title_en || a.title_id : a.title_id) || a.code || a.id);
        }
        setTitleMap(titles);

        const doneIds = new Set<string>();
        for (const asg of assignRes?.data ?? []) {
          if (asg.status === "completed" && asg.item_id) {
            doneIds.add(asg.item_id);
          }
        }
        setCompletedItemIds(doneIds);

        const list: PathDetail[] = res?.data ?? [];
        const withItems = await Promise.all(
          list.map(async (p) => {
            try {
              const itemsRes = await learningPathService.getItems(p.id);
              return { ...p, items: itemsRes?.data ?? [] };
            } catch {
              return { ...p, items: [] };
            }
          })
        );
        setPaths(withItems);
      })
      .catch((err) => {
        setPaths([]);
        setNotice(getApiErrorMessage(err, copy.loadFailed));
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const openItem = (step: PathItem) => {
    if (step.item_type === "course") {
      router.push(`/learning?course_id=${step.item_id}`);
    } else if (step.item_type === "sop") {
      router.push(`/sop?sop_id=${step.item_id}`);
    } else if (step.item_type === "assessment") {
      router.push(`/assessments?assessment_id=${step.item_id}`);
    }
  };

  return (
    <EmployeeShell
      activePage="learning-path"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      {loading ? (
        <p className="mt-6 text-sm text-text-secondary">{copy.loading}</p>
      ) : paths.length === 0 ? (
        <div className="mt-6">
          <EmptyState message={copy.empty} />
        </div>
      ) : (
        <div className="mt-6 space-y-8">
          {paths.map((path) => {
            const items = path.items ?? [];
            const itemById = new Map(items.map((i) => [i.id, i]));

            return (
              <section aria-label={path.title} key={path.id}>
                <div className="flex items-center justify-between gap-4 bg-[#F3F4F6] px-4 py-3 text-sm">
                  <div>
                    <h2 className="font-semibold text-text-primary">{path.title}</h2>
                    {path.description && (
                      <p className="mt-0.5 text-xs text-text-secondary">{path.description}</p>
                    )}
                  </div>
                  <p className="text-text-secondary">{copy.itemsLabel(items.length || path.items_count || 0)}</p>
                </div>

                {items.length > 0 && (
                  <ol>
                    {items.map((step, index) => {
                      const isDone = completedItemIds.has(step.item_id);
                      const prereqItem = step.prerequisite_item_id ? itemById.get(step.prerequisite_item_id) : null;
                      const isLocked = Boolean(prereqItem && !completedItemIds.has(prereqItem.item_id));
                      const itemTitle = titleMap.get(step.item_id) || `${copy.types[step.item_type] ?? step.item_type} #${step.sequence_order || index + 1}`;

                      return (
                        <li
                          className="grid min-h-[64px] grid-cols-[40px_minmax(0,1fr)] items-center gap-x-4 border-b border-border-default px-4 py-3 sm:grid-cols-[40px_minmax(0,1fr)_120px_110px_80px]"
                          key={step.id}
                        >
                          <span className="flex size-8 items-center justify-center rounded-sm bg-[#F3F4F6] text-sm font-semibold text-text-secondary">
                            {isLocked ? <LockKeyhole className="size-4" /> : step.sequence_order || index + 1}
                          </span>
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold leading-5 text-text-primary">{itemTitle}</h3>
                            <p className="text-xs text-text-secondary">
                              {copy.types[step.item_type] ?? step.item_type}
                            </p>
                          </div>
                          <span className="text-xs text-text-secondary">
                            {isDone ? copy.completed : isLocked ? copy.locked : copy.types[step.item_type] ?? step.item_type}
                          </span>
                          <span
                            className={`inline-flex justify-center rounded-sm px-2 py-1 text-xs ${
                              step.is_mandatory ? "bg-[#FEE2E2] text-[#B91C1C]" : "bg-[#F3F4F6] text-text-secondary"
                            }`}
                          >
                            {step.is_mandatory ? copy.mandatory : copy.optional}
                          </span>
                          <div className="text-right">
                            <button
                              type="button"
                              disabled={isLocked}
                              onClick={() => openItem(step)}
                              className="text-sm text-action-link hover:underline disabled:cursor-not-allowed disabled:text-text-secondary disabled:no-underline"
                            >
                              {copy.open}
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </section>
            );
          })}
        </div>
      )}

      {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
    </EmployeeShell>
  );
}
