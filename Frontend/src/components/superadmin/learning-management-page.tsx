"use client";

import { useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ChevronDown, Search } from "lucide-react";
import { Toast } from "@/components/ui/toast";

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
      courseFilter: "Kursus",
      typeFilter: "Tipe",
      searchPlaceholder: "Cari judul",
      tableCourses: {
        title: "Judul",
        category: "Kategori",
        lessons: "Jumlah pelajaran",
        duration: "Durasi",
        status: "Status",
        action: "Aksi",
      },
      tableLessons: {
        title: "Judul Pelajaran",
        course: "Kursus",
        duration: "Durasi",
        type: "Tipe",
        status: "Status",
        action: "Aksi",
      },
      tableVideos: {
        title: "Judul Video",
        course: "Kursus",
        duration: "Durasi",
        resolution: "Resolusi",
        status: "Status",
        action: "Aksi",
      },
      tableMaterials: {
        title: "Judul Materi",
        course: "Kursus",
        format: "Format",
        size: "Ukuran",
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
      courseFilter: "Course",
      typeFilter: "Type",
      searchPlaceholder: "Search title",
      tableCourses: {
        title: "Title",
        category: "Category",
        lessons: "Lessons count",
        duration: "Duration",
        status: "Status",
        action: "Action",
      },
      tableLessons: {
        title: "Lesson Title",
        course: "Course",
        duration: "Duration",
        type: "Type",
        status: "Status",
        action: "Action",
      },
      tableVideos: {
        title: "Video Title",
        course: "Course",
        duration: "Duration",
        resolution: "Resolution",
        status: "Status",
        action: "Action",
      },
      tableMaterials: {
        title: "Material Title",
        course: "Course",
        format: "Format",
        size: "Size",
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

  const lessonsData = [
    { title: "Pengantar K3 Konstruksi", course: "Keselamatan dan Kesehatan Kerja", duration: "15 menit", type: "Video", status: "Terbit" },
    { title: "Penggunaan Alat Pelindung Diri (APD)", course: "Keselamatan dan Kesehatan Kerja", duration: "20 menit", type: "Video", status: "Terbit" },
    { title: "Prosedur Evakuasi Darurat", course: "Keselamatan dan Kesehatan Kerja", duration: "25 menit", type: "Dokumen", status: "Terbit" },
    { title: "Standar Pelayanan Prima", course: "Dasar Pelayanan Pelanggan", duration: "15 menit", type: "Video", status: "Draf" },
    { title: "Komunikasi Efektif dengan Pelanggan", course: "Dasar Pelayanan Pelanggan", duration: "30 menit", type: "Video", status: "Terbit" },
    { title: "Pengenalan Perusahaan dan Nilai Inti", course: "Orientasi Karyawan Baru", duration: "20 menit", type: "Dokumen", status: "Terbit" },
  ];

  const videosData = [
    { title: "Mengenal Sistem LMS", course: "Orientasi Karyawan Baru", duration: "04:30", resolution: "1080p", status: "Terbit" },
    { title: "Pengantar K3 Konstruksi", course: "Keselamatan dan Kesehatan Kerja", duration: "15:00", resolution: "1080p", status: "Terbit" },
    { title: "Penggunaan Alat Pelindung Diri (APD)", course: "Keselamatan dan Kesehatan Kerja", duration: "20:00", resolution: "720p", status: "Terbit" },
    { title: "Standar Pelayanan Prima", course: "Dasar Pelayanan Pelanggan", duration: "15:00", resolution: "1080p", status: "Draf" },
    { title: "Komunikasi Efektif dengan Pelanggan", course: "Dasar Pelayanan Pelanggan", duration: "30:00", resolution: "1080p", status: "Terbit" },
  ];

export default function LearningManagementPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"courses" | "lessons" | "videos" | "materials">("courses");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [notice, setNotice] = useState("");

  const filteredCourses = coursesData.filter(
    (course) =>
      (!categoryFilter || course.category === categoryFilter) &&
      course.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredLessons = lessonsData.filter(
    (lesson) =>
      (!courseFilter || lesson.course === courseFilter) &&
      (!typeFilter || lesson.type === typeFilter) &&
      lesson.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredVideos = videosData.filter(
    (video) =>
      (!courseFilter || video.course === courseFilter) &&
      video.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const materialsData = [
    { title: "Modul Orientasi Karyawan Baru", course: "Orientasi Karyawan Baru", format: "PDF", size: "2.4 MB", status: "Terbit" },
    { title: "Panduan Keselamatan Kerja K3", course: "Keselamatan dan Kesehatan Kerja", format: "PDF", size: "4.1 MB", status: "Terbit" },
    { title: "SOP Pelayanan Pelanggan", course: "Dasar Pelayanan Pelanggan", format: "PDF", size: "1.8 MB", status: "Draf" },
    { title: "Kebijakan Data Karyawan", course: "Pengelolaan Data Karyawan", format: "DOCX", size: "950 KB", status: "Terbit" },
  ];

  const filteredMaterials = materialsData.filter(
    (material) =>
      (!courseFilter || material.course === courseFilter) &&
      material.title.toLowerCase().includes(searchQuery.toLowerCase()),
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

              <FilterTrigger
                fields={[
                  { key: "category", label: copy.categoryFilter, onChange: setCategoryFilter, options: ["Orientasi", "Keselamatan", "Layanan", "Administrasi", "Kepatuhan"], placeholder: copy.categoryFilter, value: categoryFilter },
                ]}
                onReset={() => setCategoryFilter("")}
              />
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
                    <th className="p-3.5">{copy.tableCourses.title}</th>
                    <th className="p-3.5">{copy.tableCourses.category}</th>
                    <th className="p-3.5">{copy.tableCourses.lessons}</th>
                    <th className="p-3.5">{copy.tableCourses.duration}</th>
                    <th className="p-3.5">{copy.tableCourses.status}</th>
                    <th className="p-3.5">{copy.tableCourses.action}</th>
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

        {/* Tab 2: Pelajaran */}
        {activeTab === "lessons" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <select
                  aria-label={copy.courseFilter}
                  value={courseFilter}
                  onChange={(e) => setCourseFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.courseFilter}</option>
                  <option value="Keselamatan dan Kesehatan Kerja">Keselamatan dan Kesehatan Kerja</option>
                  <option value="Dasar Pelayanan Pelanggan">Dasar Pelayanan Pelanggan</option>
                  <option value="Orientasi Karyawan Baru">Orientasi Karyawan Baru</option>
                </select>
                <ChevronDown aria-hidden="true" className="pointer-events-none absolute right-3 top-3 size-4 text-text-secondary" />
              </div>

              <div className="relative w-full sm:w-48">
                <select
                  aria-label={copy.typeFilter}
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.typeFilter}</option>
                  <option value="Video">Video</option>
                  <option value="Dokumen">Dokumen</option>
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

              <FilterTrigger
                fields={[
                  { key: "course", label: copy.courseFilter, onChange: setCourseFilter, options: ["Keselamatan dan Kesehatan Kerja", "Dasar Pelayanan Pelanggan", "Orientasi Karyawan Baru"], placeholder: copy.courseFilter, value: courseFilter },
                  { key: "type", label: copy.typeFilter, onChange: setTypeFilter, options: ["Video", "Dokumen"], placeholder: copy.typeFilter, value: typeFilter },
                ]}
                onReset={() => {
                  setCourseFilter("");
                  setTypeFilter("");
                }}
              />
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[32%]" />
                  <col className="w-[28%]" />
                  <col className="w-[12%]" />
                  <col className="w-[12%]" />
                  <col className="w-[10%]" />
                  <col className="w-[6%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.tableLessons.title}</th>
                    <th className="p-3.5">{copy.tableLessons.course}</th>
                    <th className="p-3.5">{copy.tableLessons.duration}</th>
                    <th className="p-3.5">{copy.tableLessons.type}</th>
                    <th className="p-3.5">{copy.tableLessons.status}</th>
                    <th className="p-3.5">{copy.tableLessons.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredLessons.map((lesson) => (
                    <tr key={lesson.title} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium text-text-primary">{lesson.title}</td>
                      <td className="p-3.5 text-text-secondary truncate">{lesson.course}</td>
                      <td className="p-3.5 text-text-secondary">{lesson.duration}</td>
                      <td className="p-3.5 text-text-secondary">{lesson.type}</td>
                      <td className="p-3.5">
                        <span className="inline-flex rounded-sm bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                          {lesson.status}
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

        {/* Tab 3: Video */}
        {activeTab === "videos" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <select
                  aria-label={copy.courseFilter}
                  value={courseFilter}
                  onChange={(e) => setCourseFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.courseFilter}</option>
                  <option value="Orientasi Karyawan Baru">Orientasi Karyawan Baru</option>
                  <option value="Keselamatan dan Kesehatan Kerja">Keselamatan dan Kesehatan Kerja</option>
                  <option value="Dasar Pelayanan Pelanggan">Dasar Pelayanan Pelanggan</option>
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

              <FilterTrigger
                fields={[
                  { key: "course", label: copy.courseFilter, onChange: setCourseFilter, options: ["Orientasi Karyawan Baru", "Keselamatan dan Kesehatan Kerja", "Dasar Pelayanan Pelanggan"], placeholder: copy.courseFilter, value: courseFilter },
                ]}
                onReset={() => setCourseFilter("")}
              />
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[32%]" />
                  <col className="w-[28%]" />
                  <col className="w-[12%]" />
                  <col className="w-[12%]" />
                  <col className="w-[10%]" />
                  <col className="w-[6%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.tableVideos.title}</th>
                    <th className="p-3.5">{copy.tableVideos.course}</th>
                    <th className="p-3.5">{copy.tableVideos.duration}</th>
                    <th className="p-3.5">{copy.tableVideos.resolution}</th>
                    <th className="p-3.5">{copy.tableVideos.status}</th>
                    <th className="p-3.5">{copy.tableVideos.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredVideos.map((video) => (
                    <tr key={video.title} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium text-text-primary">{video.title}</td>
                      <td className="p-3.5 text-text-secondary truncate">{video.course}</td>
                      <td className="p-3.5 text-text-secondary">{video.duration}</td>
                      <td className="p-3.5 text-text-secondary">{video.resolution}</td>
                      <td className="p-3.5">
                        <span className="inline-flex rounded-sm bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                          {video.status}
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

        {/* Tab 4: Materi */}
        {activeTab === "materials" && (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <select
                  aria-label={copy.courseFilter}
                  value={courseFilter}
                  onChange={(e) => setCourseFilter(e.target.value)}
                  className="h-10 w-full appearance-none rounded-sm border border-border-default bg-white px-3 pr-8 text-sm text-text-secondary outline-none focus:border-brand-navy"
                >
                  <option value="">{copy.courseFilter}</option>
                  <option value="Orientasi Karyawan Baru">Orientasi Karyawan Baru</option>
                  <option value="Keselamatan dan Kesehatan Kerja">Keselamatan dan Kesehatan Kerja</option>
                  <option value="Dasar Pelayanan Pelanggan">Dasar Pelayanan Pelanggan</option>
                  <option value="Pengelolaan Data Karyawan">Pengelolaan Data Karyawan</option>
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

              <FilterTrigger
                fields={[
                  { key: "course", label: copy.courseFilter, onChange: setCourseFilter, options: ["Orientasi Karyawan Baru", "Keselamatan dan Kesehatan Kerja", "Dasar Pelayanan Pelanggan", "Pengelolaan Data Karyawan"], placeholder: copy.courseFilter, value: courseFilter },
                ]}
                onReset={() => setCourseFilter("")}
              />
            </div>

            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[900px] table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-[34%]" />
                  <col className="w-[30%]" />
                  <col className="w-[12%]" />
                  <col className="w-[10%]" />
                  <col className="w-[8%]" />
                  <col className="w-[6%]" />
                </colgroup>
                <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary border-b border-border-default">
                  <tr>
                    <th className="p-3.5">{copy.tableMaterials.title}</th>
                    <th className="p-3.5">{copy.tableMaterials.course}</th>
                    <th className="p-3.5">{copy.tableMaterials.format}</th>
                    <th className="p-3.5">{copy.tableMaterials.size}</th>
                    <th className="p-3.5">{copy.tableMaterials.status}</th>
                    <th className="p-3.5">{copy.tableMaterials.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {filteredMaterials.map((material) => (
                    <tr key={material.title} className="hover:bg-surface-selected/50">
                      <td className="p-3.5 font-medium text-text-primary">{material.title}</td>
                      <td className="p-3.5 text-text-secondary truncate">{material.course}</td>
                      <td className="p-3.5 text-text-secondary">{material.format}</td>
                      <td className="p-3.5 text-text-secondary">{material.size}</td>
                      <td className="p-3.5">
                        <span className="inline-flex rounded-sm bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
                          {material.status}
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
        {activeTab !== "courses" && activeTab !== "lessons" && activeTab !== "videos" && activeTab !== "materials" && (
          <div className="border border-border-default p-8 text-center text-sm text-text-secondary">
            Tab {copy.tabs[activeTab]} siap dikonfigurasi.
          </div>
        )}

        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
