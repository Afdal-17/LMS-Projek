"use client";

import { useEffect, useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { ModalForm } from "@/components/ui/modal-form";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { courseService } from "@/lib/courseService";
import { getApiErrorMessage } from "@/lib/api";

interface CourseRow {
  id: string;
  code: string;
  title: string;
  title_id?: string;
  title_en?: string;
  description?: string;
  is_mandatory: boolean;
  status: string;
  lessons_count?: number;
}

interface LessonRow {
  id: string;
  sequence_order: number;
  title: string;
  title_id?: string;
  title_en?: string;
  content_type: string;
  status: string;
  materials_count?: number;
}

interface MaterialRow {
  id: string;
  lesson_id: string;
  original_name: string;
  mime_type?: string | null;
  file_size?: number | null;
  sequence_order?: number;
  external_url?: string | null;
  thumbnail_url?: string | null;
  duration_seconds?: number | null;
  download_url?: string | null;
}

type TabKey = "courses" | "lessons" | "video" | "material";

const translations = {
  id: {
    pageTitle: "Manajemen Pembelajaran",
    subtitle: "Kelola katalog kursus, pelajaran, video, dan materi pembelajaran.",
    addCourse: "Tambah Kursus",
    editCourse: "Ubah Kursus",
    addLesson: "Tambah Pelajaran",
    editLesson: "Ubah Pelajaran",
    uploadMaterial: "Unggah Materi",
    selectCourse: "Pilih Kursus",
    selectLesson: "Pilih Pelajaran",
    tabs: { courses: "Kursus", lessons: "Pelajaran", video: "Video", material: "Materi" },
    search: "Cari kursus...",
    columns: { code: "Kode", title: "Judul", mandatory: "Jenis", lessons: "Modul", status: "Status", action: "Aksi" },
    videoCols: { title: "Judul video", course: "Kursus", source: "Sumber", action: "Aksi" },
    materialCols: { title: "Nama berkas", type: "Tipe MIME", course: "Kursus", lesson: "Pelajaran", size: "Ukuran", action: "Aksi" },
    mandatory: "Wajib",
    optional: "Opsional",
    publish: "Terbitkan",
    archive: "Arsipkan",
    edit: "Ubah",
    delete: "Hapus",
    download: "Unduh / Buka",
    viewLessons: "Lihat Modul",
    emptyCourses: "Belum ada kursus.",
    emptyLessons: "Belum ada pelajaran pada kursus ini.",
    emptyVideo: "Belum ada video pembelajaran.",
    emptyMaterial: "Belum ada materi yang diunggah.",
    loading: "Memuat data...",
    saveSuccess: "Perubahan berhasil disimpan.",
    uploadSuccess: "Materi berhasil diunggah.",
    saveFailed: "Gagal memproses permintaan.",
    deleted: "Data berhasil dihapus.",
    selectLessonRequired: "Pilih pelajaran tujuan terlebih dahulu.",
    materialConflict: "Hanya bisa memilih satu materi: unggah berkas ATAU isi link video, tidak keduanya.",
    materialOneOnly: "Pelajaran ini sudah memiliki 1 materi. Hapus materi lama terlebih dahulu jika ingin mengganti.",
    materialMissing: "Pilih berkas atau masukkan link video.",
    fields: {
      code: "Kode Kursus",
      titleId: "Judul (ID)",
      titleEn: "Judul (EN)",
      descId: "Deskripsi (ID)",
      mandatory: "Wajib",
      status: "Status",
      seq: "Urutan",
      contentType: "Tipe Konten",
    },
  },
  en: {
    pageTitle: "Learning Management",
    subtitle: "Manage course catalog, lessons, videos, and learning materials.",
    addCourse: "Add Course",
    editCourse: "Edit Course",
    addLesson: "Add Lesson",
    editLesson: "Edit Lesson",
    uploadMaterial: "Upload Material",
    selectCourse: "Select Course",
    selectLesson: "Select Lesson",
    tabs: { courses: "Courses", lessons: "Lessons", video: "Video", material: "Materials" },
    search: "Search courses...",
    columns: { code: "Code", title: "Title", mandatory: "Type", lessons: "Lessons", status: "Status", action: "Action" },
    videoCols: { title: "Video title", course: "Course", source: "Source", action: "Action" },
    materialCols: { title: "File name", type: "MIME Type", course: "Course", lesson: "Lesson", size: "Size", action: "Action" },
    mandatory: "Mandatory",
    optional: "Optional",
    publish: "Publish",
    archive: "Archive",
    edit: "Edit",
    delete: "Delete",
    download: "Download / Open",
    viewLessons: "View Lessons",
    emptyCourses: "No courses yet.",
    emptyLessons: "No lessons in this course yet.",
    emptyVideo: "No video lessons or video materials yet.",
    emptyMaterial: "No uploaded materials yet.",
    loading: "Loading data...",
    saveSuccess: "Changes saved successfully.",
    uploadSuccess: "Material uploaded successfully.",
    saveFailed: "Failed to process request.",
    deleted: "Item deleted successfully.",
    selectLessonRequired: "Please select a target lesson first.",
    materialConflict: "Only one material is allowed: upload a file OR enter a video link, not both.",
    materialOneOnly: "This lesson already has 1 material. Delete the existing material first to replace it.",
    materialMissing: "Please choose a file or enter a video link.",
    fields: {
      code: "Course Code",
      titleId: "Title (ID)",
      titleEn: "Title (EN)",
      descId: "Description (ID)",
      mandatory: "Mandatory",
      status: "Status",
      seq: "Sequence",
      contentType: "Content Type",
    },
  },
} as const;

export default function SuperadminLearningManagementPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<TabKey>("courses");
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<CourseRow | null>(null);
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [videos, setVideos] = useState<{ id: string; title: string; courseTitle: string; source: string; url?: string | null }[]>([]);
  const [materials, setMaterials] = useState<{ material: MaterialRow; course: CourseRow; lessonTitle: string }[]>([]);
  const [allLessonsForUpload, setAllLessonsForUpload] = useState<{ id: string; label: string }[]>([]);
  const [uploadLessonId, setUploadLessonId] = useState("");
  const [materialModalOpen, setMaterialModalOpen] = useState(false);
  const [materialFile, setMaterialFile] = useState<File | null>(null);
  const [materialTitle, setMaterialTitle] = useState("");
  const [materialLink, setMaterialLink] = useState("");
  const [materialDuration, setMaterialDuration] = useState("");
  const [uploading, setUploading] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [tabLoading, setTabLoading] = useState(false);
  const [aggregateTick, setAggregateTick] = useState(0);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");
  const [deleting, setDeleting] = useState<{ id: string; label: string; kind: "course" | "material" } | null>(null);

  const [courseModal, setCourseModal] = useState<{
    id?: string;
    code: string;
    title_id: string;
    title_en: string;
    description_id: string;
    is_mandatory: boolean;
    status: "draft" | "published" | "archived";
  } | null>(null);

  const [lessonModal, setLessonModal] = useState<{
    id?: string;
    sequence_order: number;
    title_id: string;
    title_en: string;
    content_type: "video" | "pdf" | "document" | "text" | "embed";
  } | null>(null);

  const loadCourses = async () => {
    setLoading(true);
    try {
      const res = await courseService.getCourses({ per_page: 100 });
      const list: CourseRow[] = res?.data ?? [];
      setCourses(list);
      if (list.length > 0 && !selectedCourse) {
        setSelectedCourse(list[0]);
      }
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.saveFailed));
    } finally {
      setLoading(false);
    }
  };

  const fetchLessonsForCourse = async (course: CourseRow) => {
    setTabLoading(true);
    try {
      const res = await courseService.getLessons(course.id);
      setLessons(res?.data ?? []);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.saveFailed));
    } finally {
      setTabLoading(false);
    }
  };

  useEffect(() => {
    loadCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  useEffect(() => {
    if (activeTab === "lessons" && selectedCourse) {
      void fetchLessonsForCourse(selectedCourse);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, selectedCourse?.id, locale]);

  useEffect(() => {
    if (activeTab !== "video" && activeTab !== "material") return;

    let cancelled = false;
    const loadAggregates = async () => {
      setTabLoading(true);
      try {
        const courseList: CourseRow[] =
          courses.length > 0 ? courses : (((await courseService.getCourses({ per_page: 100 }))?.data ?? []) as CourseRow[]);
        const lessonLists = await Promise.all(
          courseList.map(async (c: CourseRow) => {
            const res = await courseService.getLessons(c.id).catch(() => ({ data: [] }));
            return { course: c, lessons: (res?.data ?? []) as LessonRow[] };
          })
        );
        if (cancelled) return;

        const flatLessonOptions = lessonLists.flatMap(({ course, lessons: ls }) =>
          ls.map((l) => ({
            id: l.id,
            label: `${course.code} — ${locale === "en" ? l.title_en || l.title : l.title_id || l.title}`,
          }))
        );
        setAllLessonsForUpload(flatLessonOptions);
        if (!uploadLessonId && flatLessonOptions[0]) {
          setUploadLessonId(flatLessonOptions[0].id);
        }

        const withMaterials = lessonLists.flatMap(({ course, lessons: ls }) => ls.map((l: LessonRow) => ({ lesson: l, course })));
        const matEntries = await Promise.all(
          withMaterials.map(async ({ lesson, course }) => {
            const res = await courseService.getMaterials(lesson.id).catch(() => ({ data: [] }));
            const lessonTitle = locale === "en" ? lesson.title_en || lesson.title : lesson.title_id || lesson.title;
            return ((res?.data ?? []) as MaterialRow[]).map((m) => ({ material: m, course, lessonTitle }));
          })
        );
        if (cancelled) return;

        const allMats = matEntries.flat();
        setMaterials(allMats);

        const lessonVideos = lessonLists
          .flatMap(({ course, lessons: ls }) =>
            ls
              .filter((l: LessonRow) => l.content_type === "video")
              .map((l: LessonRow) => ({
                id: `lesson-${l.id}`,
                title: locale === "en" ? l.title_en || l.title : l.title_id || l.title,
                courseTitle: locale === "en" ? course.title_en || course.title : course.title_id || course.title,
                source: "Lesson",
                url: null as string | null,
              }))
          );
        const materialVideos = allMats
          .filter(
            ({ material }) =>
              Boolean(material.external_url) ||
              material.mime_type?.startsWith("video/") ||
              /\.(mp4|webm|mov|avi)$/i.test(material.original_name || "")
          )
          .map(({ material, course }) => ({
            id: `mat-${material.id}`,
            title: material.original_name,
            courseTitle: locale === "en" ? course.title_en || course.title : course.title_id || course.title,
            source: material.external_url ? "Link" : "Upload",
            url: material.external_url || material.download_url || null,
          }));
        setVideos([...materialVideos, ...lessonVideos]);
      } catch (err) {
        if (!cancelled) {
          setNoticeType("warning");
          setNotice(getApiErrorMessage(err, copy.saveFailed));
        }
      } finally {
        if (!cancelled) setTabLoading(false);
      }
    };
    loadAggregates();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, courses, aggregateTick, locale]);

  const openCourseLessons = (course: CourseRow) => {
    setSelectedCourse(course);
    setActiveTab("lessons");
  };

  const saveCourse = async () => {
    if (!courseModal) return;
    try {
      const payload = {
        code: courseModal.code.trim(),
        title_id: courseModal.title_id.trim(),
        title_en: (courseModal.title_en || courseModal.title_id).trim(),
        description_id: courseModal.description_id.trim() || null,
        is_mandatory: courseModal.is_mandatory,
        status: courseModal.status,
      };
      if (courseModal.id) {
        await courseService.updateCourse(courseModal.id, payload);
      } else {
        await courseService.createCourse(payload);
      }
      setCourseModal(null);
      setNoticeType("success");
      setNotice(copy.saveSuccess);
      await loadCourses();
      setAggregateTick((t) => t + 1);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.saveFailed));
    }
  };

  const saveLesson = async () => {
    if (!lessonModal || !selectedCourse) return;
    try {
      const payload = {
        sequence_order: Number(lessonModal.sequence_order),
        title_id: lessonModal.title_id.trim(),
        title_en: (lessonModal.title_en || lessonModal.title_id).trim(),
        content_type: lessonModal.content_type,
      };
      if (lessonModal.id) {
        await courseService.updateLesson(lessonModal.id, payload);
      } else {
        await courseService.createLesson(selectedCourse.id, { ...payload, status: "published" });
      }
      setLessonModal(null);
      setNoticeType("success");
      setNotice(copy.saveSuccess);
      await fetchLessonsForCourse(selectedCourse);
      setAggregateTick((t) => t + 1);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.saveFailed));
    }
  };

  const openMaterialModal = (preselectedLessonId?: string) => {
    setMaterialFile(null);
    setMaterialTitle("");
    setMaterialLink("");
    setMaterialDuration("");
    if (preselectedLessonId) {
      setUploadLessonId(preselectedLessonId);
    } else if (!uploadLessonId && allLessonsForUpload[0]) {
      setUploadLessonId(allLessonsForUpload[0].id);
    }
    setMaterialModalOpen(true);
  };

  const selectedLessonHasMaterial = Boolean(
    uploadLessonId && materials.some((m) => m.material.lesson_id === uploadLessonId)
  );
  const hasBothInputs = Boolean(materialFile && materialLink.trim());

  const handleSaveMaterial = async () => {
    if (!uploadLessonId) {
      setNoticeType("warning");
      setNotice(copy.selectLessonRequired);
      return;
    }
    if (selectedLessonHasMaterial) {
      setNoticeType("warning");
      setNotice(copy.materialOneOnly);
      return;
    }
    if (hasBothInputs) {
      setNoticeType("warning");
      setNotice(copy.materialConflict);
      return;
    }
    if (!materialFile && !materialLink.trim()) {
      setNoticeType("warning");
      setNotice(copy.materialMissing);
      return;
    }

    setUploading(true);
    try {
      if (materialFile) {
        const formData = new FormData();
        formData.append("file", materialFile);
        formData.append("original_name", materialTitle.trim() || materialFile.name);
        if (materialDuration) {
          formData.append("duration_seconds", materialDuration);
        }
        await courseService.createMaterial(uploadLessonId, formData);
      } else {
        await courseService.createMaterial(uploadLessonId, {
          external_url: materialLink.trim(),
          original_name: materialTitle.trim() || undefined,
          duration_seconds: materialDuration ? Number(materialDuration) : undefined,
        });
      }
      setMaterialModalOpen(false);
      setNoticeType("success");
      setNotice(copy.uploadSuccess);
      setAggregateTick((t) => t + 1);
      if (selectedCourse) {
        void fetchLessonsForCourse(selectedCourse);
      }
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.saveFailed));
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteMaterial = async (id: string) => {
    try {
      await courseService.deleteMaterial(id);
      setNoticeType("success");
      setNotice(copy.deleted);
      setAggregateTick((t) => t + 1);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.saveFailed));
    }
  };

  const handleAction = async (fn: () => Promise<unknown>, okMsg: string = copy.saveSuccess) => {
    try {
      await fn();
      setNoticeType("success");
      setNotice(okMsg);
      await loadCourses();
      setAggregateTick((t) => t + 1);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.saveFailed));
    }
  };

  const filtered = courses.filter((c) => {
    const q = search.toLowerCase();
    const title = (c.title || c.title_id || c.title_en || "").toLowerCase();
    const code = (c.code || "").toLowerCase();
    return title.includes(q) || code.includes(q);
  });

  return (
    <SuperadminShell activePage="learning-management" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>

        <div className="border-b border-border-default">
          <nav className="flex gap-8">
            {(["courses", "lessons", "video", "material"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`border-b-2 pb-3 text-sm font-medium ${
                  activeTab === tab ? "border-brand-navy text-brand-navy" : "border-transparent text-text-secondary"
                }`}
              >
                {copy.tabs[tab]}
              </button>
            ))}
          </nav>
        </div>

        {activeTab === "courses" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={copy.search}
                className="h-10 w-full max-w-xs rounded-sm border border-border-default px-3 text-sm outline-none focus:border-brand-navy"
              />
              <button
                type="button"
                onClick={() =>
                  setCourseModal({
                    code: "",
                    title_id: "",
                    title_en: "",
                    description_id: "",
                    is_mandatory: true,
                    status: "draft",
                  })
                }
                className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar"
              >
                {copy.addCourse}
              </button>
            </div>

            {loading ? (
              <p className="text-sm text-text-secondary">{copy.loading}</p>
            ) : filtered.length === 0 ? (
              <EmptyState message={copy.emptyCourses} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[850px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.columns.code}</th>
                      <th className="p-3">{copy.columns.title}</th>
                      <th className="p-3">{copy.columns.mandatory}</th>
                      <th className="p-3">{copy.columns.lessons}</th>
                      <th className="p-3">{copy.columns.status}</th>
                      <th className="p-3">{copy.columns.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {filtered.map((c) => (
                      <tr key={c.id} className="hover:bg-surface-selected/50">
                        <td className="p-3 text-text-secondary">{c.code}</td>
                        <td className="p-3 font-semibold text-text-primary">{c.title}</td>
                        <td className="p-3">{c.is_mandatory ? copy.mandatory : copy.optional}</td>
                        <td className="p-3">{c.lessons_count ?? 0}</td>
                        <td className="p-3">
                          <span className="rounded-sm bg-[#F3F4F6] px-2 py-0.5 text-xs">{c.status}</span>
                        </td>
                        <td className="p-3 space-x-3 whitespace-nowrap">
                          <button type="button" onClick={() => openCourseLessons(c)} className="text-action-link hover:underline">
                            {copy.viewLessons}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setCourseModal({
                                id: c.id,
                                code: c.code,
                                title_id: c.title_id || c.title,
                                title_en: c.title_en || c.title,
                                description_id: c.description || "",
                                is_mandatory: !!c.is_mandatory,
                                status: (c.status as "draft" | "published" | "archived") || "draft",
                              })
                            }
                            className="text-action-link hover:underline"
                          >
                            {copy.edit}
                          </button>
                          {c.status !== "published" && (
                            <button
                              type="button"
                              onClick={() => handleAction(() => courseService.publishCourse(c.id))}
                              className="text-emerald-700 hover:underline"
                            >
                              {copy.publish}
                            </button>
                          )}
                          {c.status === "published" && (
                            <button
                              type="button"
                              onClick={() => handleAction(() => courseService.archiveCourse(c.id))}
                              className="text-amber-700 hover:underline"
                            >
                              {copy.archive}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setDeleting({ id: c.id, label: c.title || c.code, kind: "course" })}
                            className="text-red-600 hover:underline"
                          >
                            {copy.delete}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "lessons" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <label className="text-xs font-semibold text-text-secondary" htmlFor="lesson-course-select">
                  {copy.selectCourse}
                </label>
                <select
                  id="lesson-course-select"
                  value={selectedCourse?.id ?? ""}
                  onChange={(e) => {
                    const found = courses.find((c) => c.id === e.target.value) ?? null;
                    setSelectedCourse(found);
                  }}
                  className="h-10 min-w-[260px] rounded-sm border border-border-default bg-white px-3 text-sm"
                >
                  <option value="">{copy.selectCourse}</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title}
                    </option>
                  ))}
                </select>
              </div>
              {selectedCourse && (
                <button
                  type="button"
                  onClick={() =>
                    setLessonModal({
                      sequence_order: lessons.length + 1,
                      title_id: "",
                      title_en: "",
                      content_type: "video",
                    })
                  }
                  className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar"
                >
                  {copy.addLesson}
                </button>
              )}
            </div>
            {tabLoading ? (
              <p className="text-sm text-text-secondary">{copy.loading}</p>
            ) : lessons.length === 0 ? (
              <EmptyState message={copy.emptyLessons} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.fields.seq}</th>
                      <th className="p-3">{copy.columns.title}</th>
                      <th className="p-3">{copy.fields.contentType}</th>
                      <th className="p-3">{copy.columns.status}</th>
                      <th className="p-3">{copy.columns.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {lessons.map((l) => (
                      <tr key={l.id}>
                        <td className="p-3">{l.sequence_order}</td>
                        <td className="p-3 font-medium">{l.title}</td>
                        <td className="p-3 text-text-secondary">{l.content_type}</td>
                        <td className="p-3">{l.status}</td>
                        <td className="p-3 space-x-3">
                          <button
                            type="button"
                            onClick={() =>
                              setLessonModal({
                                id: l.id,
                                sequence_order: l.sequence_order,
                                title_id: l.title_id || l.title,
                                title_en: l.title_en || l.title,
                                content_type: l.content_type as "video" | "pdf" | "document" | "text" | "embed",
                              })
                            }
                            className="text-action-link hover:underline"
                          >
                            {copy.edit}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setAllLessonsForUpload([
                                { id: l.id, label: `${selectedCourse?.code ?? ""} — ${l.title}` },
                              ]);
                              openMaterialModal(l.id);
                            }}
                            className="text-brand-navy hover:underline"
                          >
                            {copy.uploadMaterial}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "video" && (
          <div className="space-y-4">
            {tabLoading ? (
              <p className="text-sm text-text-secondary">{copy.loading}</p>
            ) : videos.length === 0 ? (
              <EmptyState message={copy.emptyVideo} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[700px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.videoCols.title}</th>
                      <th className="p-3">{copy.videoCols.course}</th>
                      <th className="p-3">{copy.videoCols.source}</th>
                      <th className="p-3">{copy.videoCols.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {videos.map((v) => (
                      <tr key={v.id}>
                        <td className="p-3 font-medium">{v.title}</td>
                        <td className="p-3 text-text-secondary">{v.courseTitle}</td>
                        <td className="p-3">
                          <span className="rounded-sm bg-[#F3F4F6] px-2 py-0.5 text-xs">{v.source}</span>
                        </td>
                        <td className="p-3">
                          {v.url ? (
                            <a
                              href={v.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-action-link hover:underline"
                            >
                              {copy.download}
                            </a>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === "material" && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => openMaterialModal()}
                className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar"
              >
                {copy.uploadMaterial}
              </button>
            </div>
            {tabLoading ? (
              <p className="text-sm text-text-secondary">{copy.loading}</p>
            ) : materials.length === 0 ? (
              <EmptyState message={copy.emptyMaterial} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[780px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.materialCols.title}</th>
                      <th className="p-3">{copy.materialCols.type}</th>
                      <th className="p-3">{copy.materialCols.size}</th>
                      <th className="p-3">{copy.materialCols.course}</th>
                      <th className="p-3">{copy.materialCols.lesson}</th>
                      <th className="p-3">{copy.materialCols.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {materials.map(({ material, course, lessonTitle }) => (
                      <tr key={material.id}>
                        <td className="p-3 font-medium">{material.original_name || "—"}</td>
                        <td className="p-3 text-text-secondary">{material.mime_type || "—"}</td>
                        <td className="p-3 text-text-secondary">
                          {material.file_size ? `${(material.file_size / 1024 / 1024).toFixed(2)} MB` : "—"}
                        </td>
                        <td className="p-3 text-text-secondary">
                          {locale === "en" ? course.title_en || course.title : course.title_id || course.title}
                        </td>
                        <td className="p-3 text-text-secondary">{lessonTitle}</td>
                        <td className="p-3 space-x-3">
                          {(material.external_url || material.download_url) && (
                            <a
                              href={material.external_url || material.download_url || "#"}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-action-link hover:underline"
                            >
                              {copy.download}
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setDeleting({ id: material.id, label: material.original_name || material.id, kind: "material" })
                            }
                            className="text-red-600 hover:underline"
                          >
                            {copy.delete}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {materialModalOpen && (
          <ModalForm
            title={copy.uploadMaterial}
            isOpen={materialModalOpen}
            onClose={() => setMaterialModalOpen(false)}
            onSubmit={handleSaveMaterial}
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.selectLesson}</label>
              <select
                value={uploadLessonId}
                onChange={(e) => setUploadLessonId(e.target.value)}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
              >
                <option value="">{copy.selectLesson}</option>
                {allLessonsForUpload.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {selectedLessonHasMaterial && (
              <p className="rounded-sm border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                {copy.materialOneOnly}
              </p>
            )}

            {hasBothInputs && (
              <p className="rounded-sm border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-700">
                {copy.materialConflict}
              </p>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">
                {locale === "id" ? "Judul Materi (Opsional)" : "Material Title (Optional)"}
              </label>
              <input
                type="text"
                value={materialTitle}
                onChange={(e) => setMaterialTitle(e.target.value)}
                placeholder={locale === "id" ? "Contoh: Video Pengenalan K3" : "e.g. Safety Induction Video"}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">
                {locale === "id" ? "1. Unggah Berkas (Video/PDF/Dokumen)" : "1. Upload File (Video/PDF/Document)"}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="file"
                  accept=".pdf,.mp4,.webm,.mov,.avi,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.png,.jpg,.jpeg"
                  onChange={(e) => setMaterialFile(e.target.files?.[0] ?? null)}
                  className="block w-full text-xs text-text-secondary file:mr-3 file:rounded-sm file:border file:border-border-default file:bg-white file:px-3 file:py-2 file:text-xs file:font-medium file:text-text-primary hover:file:bg-surface-selected"
                />
                {materialFile && (
                  <button
                    type="button"
                    onClick={() => setMaterialFile(null)}
                    className="shrink-0 text-xs text-red-600 hover:underline"
                  >
                    {locale === "id" ? "Hapus" : "Clear"}
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">
                {locale === "id" ? "2. Atau Link Video (YouTube, Vimeo, Drive, MP4)" : "2. Or Video Link (YouTube, Vimeo, Drive, MP4)"}
              </label>
              <input
                type="url"
                value={materialLink}
                onChange={(e) => setMaterialLink(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">
                {locale === "id" ? "Durasi Video (detik, opsional)" : "Video Duration (seconds, optional)"}
              </label>
              <input
                type="number"
                min={0}
                value={materialDuration}
                onChange={(e) => setMaterialDuration(e.target.value)}
                placeholder="300"
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>

            {uploading && (
              <p className="text-xs text-text-secondary">{copy.loading}</p>
            )}
          </ModalForm>
        )}

        {courseModal && (
          <ModalForm
            title={courseModal.id ? copy.editCourse : copy.addCourse}
            isOpen={!!courseModal}
            onClose={() => setCourseModal(null)}
            onSubmit={saveCourse}
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.code}</label>
              <input
                type="text"
                disabled={!!courseModal.id}
                value={courseModal.code}
                onChange={(e) => setCourseModal({ ...courseModal, code: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm disabled:bg-[#F3F4F6]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.titleId}</label>
              <input
                type="text"
                value={courseModal.title_id}
                onChange={(e) => setCourseModal({ ...courseModal, title_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.titleEn}</label>
              <input
                type="text"
                value={courseModal.title_en}
                onChange={(e) => setCourseModal({ ...courseModal, title_en: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.descId}</label>
              <textarea
                rows={3}
                value={courseModal.description_id}
                onChange={(e) => setCourseModal({ ...courseModal, description_id: e.target.value })}
                className="w-full rounded-sm border border-border-default p-2.5 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.status}</label>
              <select
                value={courseModal.status}
                onChange={(e) => setCourseModal({ ...courseModal, status: e.target.value as "draft" | "published" | "archived" })}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
              >
                <option value="draft">draft</option>
                <option value="published">published</option>
                <option value="archived">archived</option>
              </select>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={courseModal.is_mandatory}
                onChange={(e) => setCourseModal({ ...courseModal, is_mandatory: e.target.checked })}
              />
              {copy.fields.mandatory}
            </label>
          </ModalForm>
        )}

        {lessonModal && (
          <ModalForm
            title={lessonModal.id ? copy.editLesson : copy.addLesson}
            isOpen={!!lessonModal}
            onClose={() => setLessonModal(null)}
            onSubmit={saveLesson}
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.seq}</label>
              <input
                type="number"
                value={lessonModal.sequence_order}
                onChange={(e) => setLessonModal({ ...lessonModal, sequence_order: Number(e.target.value) })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.titleId}</label>
              <input
                type="text"
                value={lessonModal.title_id}
                onChange={(e) => setLessonModal({ ...lessonModal, title_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.titleEn}</label>
              <input
                type="text"
                value={lessonModal.title_en}
                onChange={(e) => setLessonModal({ ...lessonModal, title_en: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fields.contentType}</label>
              <select
                value={lessonModal.content_type}
                onChange={(e) =>
                  setLessonModal({
                    ...lessonModal,
                    content_type: e.target.value as "video" | "pdf" | "document" | "text" | "embed",
                  })
                }
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
              >
                <option value="video">video</option>
                <option value="pdf">pdf</option>
                <option value="document">document</option>
                <option value="text">text</option>
                <option value="embed">embed</option>
              </select>
            </div>
          </ModalForm>
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
        {deleting && (
          <ConfirmModal
            danger
            itemLabel={deleting.label}
            onConfirm={() =>
              deleting.kind === "course"
                ? handleAction(() => courseService.deleteCourse(deleting.id), copy.deleted)
                : handleDeleteMaterial(deleting.id)
            }
            onClose={() => setDeleting(null)}
          />
        )}
      </div>
    </SuperadminShell>
  );
}
