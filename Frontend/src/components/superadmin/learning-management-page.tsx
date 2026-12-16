"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { ChevronDown, Search } from "lucide-react";

const translations = {
  id: {
    pageTitle: "Manajemen Pembelajaran",
    subtitle: "Kelola kursus, pelajaran, video, dan materi.",
    tabs: {
      courses: "Kursus",
      lessons: "Pelajaran",
      videos: "Video",
      materials: "Materi",
    },
    categoryFilter: "Kategori",
    searchPlaceholder: "Cari judul",
    table: {
      title: "Judul",
      category: "Kategori",
      lessons: "Jumlah pelajaran",
      duration: "Durasi",
      status: "Status",
      action: "Aksi",
    },
    statuses: {
      published: "Terbit",
      draft: "Draf",
    },
    edit: "Ubah",
    notice: (action: string) => `Aksi "${action}" belum terhubung ke backend.`,
  },
  en: {
    pageTitle: "Learning Management",
    subtitle: "Manage courses, lessons, videos, and materials.",
    tabs: {
      courses: "Courses",
      lessons: "Lessons",
      videos: "Videos",
      materials: "Materials",
    },
    categoryFilter: "Category",
    searchPlaceholder: "Search title",
    table: {
      title: "Title",
      category: "Category",
      lessons: "Lessons count",
      duration: "Duration",
      status: "Status",
      action: "Action",
    },
    statuses: {
      published: "Published",
      draft: "Draft",
    },
    edit: "Edit",
    notice: (action: string) => `Action "${action}" is not connected to backend yet.`,
  },
} as const;

const coursesData = [
  { title: "Orientasi Karyawan Baru", category: "Orientasi", lessons: 8, duration: "120 menit", status: "Terbit" },
  { title: "Keselamatan dan Kesehatan Kerja", category: "Keselamatan", lessons: 6, duration: "90 menit", status: "Terbit" },
  { title: "Dasar Pelayanan Pelanggan", category: "Layanan", lessons: 5, duration: "75 menit", status: "Draf" },
  { title: "Pengelolaan Data Karyawan", category: "Administrasi", lessons: 4, duration: "60 menit", status: "Terbit" },
  { title: "Etika dan Budaya Kerja", category: "Kepatuhan", lessons: 3, duration: "45 menit", status: "Draf" },
];

export default function LearningManagementPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"courses" | "lessons" | "videos" | "materials">("courses");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [notice, setNotice] = useState("");

  const filteredCourses = coursesData.filter(
    (course) =>
      (!categoryFilter || course.category === categoryFilter) &&
      course.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <SuperadminShell
      activePage="learning-management"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <div className="space-y-6">
        <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

        {/* Tabs */}
        <div className="border-b border-border-default">
          <nav aria-label="Tabs" className="flex gap-8">
            {(["courses", "lessons", "videos", "materials"] as const).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveTab(tab);
                    setNotice("");
                  }}
                  className={`relative pb-3 text-sm font-medium transition-colors ${
                    isActive ? "text-text-primary" : "text-text-secondary hover:text-text-primary"
                  }`}
                  type="button"
                >
                  {copy.tabs[tab]}
                  {isActive && (
                    <span aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-navy" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Tab 1: Kursus */}
        {activeTab === "courses" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <select
                  aria-label={copy.categoryFilter}
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.categoryFilter}</option>
                  <option value="Orientasi">Orientasi</option>
                  <option value="Keselamatan">Keselamatan</option>
                  <option value="Layanan">Layanan</option>
                  <option value="Administrasi">Administrasi</option>
                  <option value="Kepatuhan">Kepatuhan</option>
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <div className="relative w-full sm:w-72">
                <Search aria-hidden="true" className="absolute left-3 top-3 size-4 text-text-secondary" />
                <input
                  type="text"
                  placeholder={copy.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-10 w-full rounded-sm border border-border-default bg-white pl-9 pr-3 text-sm text-text-primary outline-none focus:border-brand-navy placeholder:text-gray-400"
                />
              </div>
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[30%]" />
                  <col className="w-[18%]" />
                  <col className="w-[16%]" />
                  <col className="w-[16%]" />
                  <col className="w-[12%]" />
                  <col className="w-[8%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.table.title}</th>
                    <th className="p-3.5">{copy.table.category}</th>
                    <th className="p-3.5">{copy.table.lessons}</th>
                    <th className="p-3.5">{copy.table.duration}</th>
                    <th className="p-3.5">{copy.table.status}</th>
                    <th className="p-3.5">{copy.table.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredCourses.map((course) => (
                    <tr key={course.title} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium text-text-primary">{course.title}</td>
                      <td className="p-3.5 text-text-secondary">{course.category}</td>
                      <td className="p-3.5 text-text-secondary">{course.lessons}</td>
                      <td className="p-3.5 text-text-secondary">{course.duration}</td>
                      <td className="p-3.5">
                        <span className="inline-flex rounded-sm bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                          {course.status}
                        </span>
                      </td>
                      <td className="p-3.5">
                        <button
                          type="button"
                          onClick={() => setNotice(copy.notice(copy.edit))}
                          className="text-action-link hover:underline"
                        >
                          {copy.edit}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab lainnya */}
        {activeTab !== "courses" && (
          <div className="border border-border-default p-8 text-center text-sm text-text-secondary">
            Tab {copy.tabs[activeTab]} siap dikonfigurasi.
          </div>
        )}

        {notice && (
          <div aria-live="polite" className="border border-border-default bg-surface-selected px-4 py-3 text-sm text-brand-navy" role="status">
            <span>{notice}</span>
            <button type="button" onClick={() => setNotice("")} className="ml-4 font-semibold text-action-link hover:underline">
              Tutup
            </button>
          </div>
        )}
      </div>
    </SuperadminShell>
  );
}
