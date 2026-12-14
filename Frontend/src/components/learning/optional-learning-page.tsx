"use client";

import { useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

const optionalCourses = {
  id: [
    { title: "Komunikasi di Tempat Kerja", category: "communication" },
    { title: "Manajemen Waktu", category: "productivity" },
    { title: "Dasar Kepemimpinan", category: "leadership" },
  ],
  en: [
    { title: "Workplace Communication", category: "communication" },
    { title: "Time Management", category: "productivity" },
    { title: "Leadership Fundamentals", category: "leadership" },
  ],
} as const;

type CourseCategory = "all" | "communication" | "productivity" | "leadership";

const translations = {
  id: {
    pageTitle: "Pembelajaran Opsional",
    subtitle: "Pelatihan tambahan untuk pengembangan Anda.",
    category: "Kategori",
    allCategories: "Semua kategori",
    categories: {
      communication: "Komunikasi",
      productivity: "Produktivitas",
      leadership: "Kepemimpinan",
    },
    progress: "Progres 0%",
    start: "Mulai",
    progressLabel: (title: string) => `Progres ${title}: 0%`,
    unavailable: (title: string) =>
      `Pembelajaran "${title}" belum terhubung ke layanan LMS.`,
    closeNotice: "Tutup pemberitahuan",
    close: "Tutup",
    empty: "Tidak ada pembelajaran untuk kategori ini.",
  },
  en: {
    pageTitle: "Optional Learning",
    subtitle: "Additional training for your development.",
    category: "Category",
    allCategories: "All categories",
    categories: {
      communication: "Communication",
      productivity: "Productivity",
      leadership: "Leadership",
    },
    progress: "0% complete",
    start: "Start",
    progressLabel: (title: string) => `${title} progress: 0%`,
    unavailable: (title: string) =>
      `"${title}" is not connected to the LMS yet.`,
    closeNotice: "Close notification",
    close: "Close",
    empty: "There are no courses in this category.",
  },
} as const;

export default function OptionalLearningPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [category, setCategory] = useState<CourseCategory>("all");
  const [actionNotice, setActionNotice] = useState("");
  const copy = translations[locale];
  const courses = optionalCourses[locale].filter(
    (course) => category === "all" || course.category === category,
  );

  function handleCategoryChange(value: string) {
    switch (value) {
      case "communication":
      case "productivity":
      case "leadership":
        setCategory(value);
        break;
      default:
        setCategory("all");
    }
  }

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

      <label className="mt-6 inline-flex">
        <span className="sr-only">{copy.category}</span>
        <select
          aria-label={copy.category}
          className="h-10 min-w-[200px] rounded-md border border-border-default bg-white px-3 text-sm text-text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
          onChange={(event) => handleCategoryChange(event.target.value)}
          value={category}
        >
          <option value="all">{copy.allCategories}</option>
          <option value="communication">
            {copy.categories.communication}
          </option>
          <option value="productivity">{copy.categories.productivity}</option>
          <option value="leadership">{copy.categories.leadership}</option>
        </select>
      </label>

      {courses.length > 0 ? (
        <ul className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <li
              className="min-h-[220px] rounded-md border border-border-default p-6"
              key={course.category}
            >
              <h2 className="text-sm font-semibold leading-5 text-text-primary">
                {course.title}
              </h2>
              <p className="mt-6 text-sm leading-5 text-text-secondary">
                {copy.progress}
              </p>
              <div
                aria-label={copy.progressLabel(course.title)}
                aria-valuemax={100}
                aria-valuemin={0}
                aria-valuenow={0}
                className="mt-2 h-1 w-full overflow-hidden rounded-sm bg-[#E5E7EB]"
                role="progressbar"
              >
                <span
                  aria-hidden="true"
                  className="block h-full w-0 bg-brand-navy"
                />
              </div>
              <button
                className="mt-6 h-9 min-w-44 rounded-sm bg-brand-navy px-3 text-left text-sm font-medium text-white hover:bg-brand-sidebar focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
                onClick={() => setActionNotice(copy.unavailable(course.title))}
                type="button"
              >
                {copy.start}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-6 text-sm text-text-secondary">{copy.empty}</p>
      )}

      {actionNotice && (
        <div
          aria-live="polite"
          className="mt-4 flex items-center justify-between gap-4 border border-border-default bg-[#F9FAFB] px-4 py-3 text-sm text-text-secondary"
          role="status"
        >
          <span>{actionNotice}</span>
          <button
            aria-label={copy.closeNotice}
            className="shrink-0 text-action-link hover:underline"
            onClick={() => setActionNotice("")}
            type="button"
          >
            {copy.close}
          </button>
        </div>
      )}
    </EmployeeShell>
  );
}
