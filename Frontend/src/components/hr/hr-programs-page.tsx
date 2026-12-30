"use client";

import { useEffect, useState } from "react";
import { HrShell } from "./hr-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { ModalForm } from "@/components/ui/modal-form";
import { Toast } from "@/components/ui/toast";
import { courseService } from "@/lib/courseService";
import { getApiErrorMessage } from "@/lib/api";

interface CourseRow {
  id: string;
  code: string;
  title: string;
  title_id?: string;
  title_en?: string;
  is_mandatory: boolean;
  lessons_count?: number;
  status: string;
}

const translations = {
  id: {
    pageTitle: "Program Pembelajaran",
    subtitle: "Daftar kursus wajib dan opsional yang tersedia.",
    tabs: { all: "Semua", mandatory: "Wajib", optional: "Opsional" },
    add: "Tambah Kursus",
    edit: "Ubah",
    publish: "Terbitkan",
    code: "Kode",
    title: "Judul",
    type: "Jenis",
    lessons: "Modul",
    status: "Status",
    action: "Aksi",
    mandatory: "Wajib",
    optional: "Opsional",
    empty: "Belum ada program pembelajaran.",
    loading: "Memuat program...",
    saved: "Program pembelajaran berhasil disimpan.",
    published: "Kursus berhasil diterbitkan.",
    loadFailed: "Gagal memuat program pembelajaran.",
  },
  en: {
    pageTitle: "Learning Programs",
    subtitle: "Mandatory and optional courses available.",
    tabs: { all: "All", mandatory: "Mandatory", optional: "Optional" },
    add: "Add Course",
    edit: "Edit",
    publish: "Publish",
    code: "Code",
    title: "Title",
    type: "Type",
    lessons: "Modules",
    status: "Status",
    action: "Action",
    mandatory: "Mandatory",
    optional: "Optional",
    empty: "No learning programs yet.",
    loading: "Loading programs...",
    saved: "Learning program saved successfully.",
    published: "Course published successfully.",
    loadFailed: "Failed to load learning programs.",
  },
} as const;

export default function HrProgramsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [filter, setFilter] = useState<"all" | "mandatory" | "optional">("all");
  const [courses, setCourses] = useState<CourseRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("warning");
  const [modal, setModal] = useState<{
    id?: string;
    code: string;
    title_id: string;
    title_en: string;
    is_mandatory: boolean;
  } | null>(null);

  const loadData = () => {
    setLoading(true);
    courseService
      .getCourses({ per_page: 100 })
      .then((res) => setCourses(res?.data ?? []))
      .catch((err) => {
        setNoticeType("warning");
        setNotice(getApiErrorMessage(err, copy.loadFailed));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const handleSave = async () => {
    if (!modal) return;
    try {
      if (modal.id) {
        await courseService.updateCourse(modal.id, {
          title_id: modal.title_id,
          title_en: modal.title_en || modal.title_id,
          is_mandatory: modal.is_mandatory,
        });
      } else {
        await courseService.createCourse({
          code: modal.code,
          title_id: modal.title_id,
          title_en: modal.title_en || modal.title_id,
          is_mandatory: modal.is_mandatory,
          status: "draft",
        });
      }
      setModal(null);
      setNoticeType("success");
      setNotice(copy.saved);
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.loadFailed));
    }
  };

  const handlePublish = async (id: string) => {
    try {
      await courseService.publishCourse(id);
      setNoticeType("success");
      setNotice(copy.published);
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.loadFailed));
    }
  };

  const filtered = courses.filter((c) =>
    filter === "all" ? true : filter === "mandatory" ? c.is_mandatory : !c.is_mandatory
  );

  return (
    <HrShell activePage="programs" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-text-secondary">{copy.subtitle}</p>
          <button
            type="button"
            onClick={() => setModal({ code: "", title_id: "", title_en: "", is_mandatory: true })}
            className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar"
          >
            {copy.add}
          </button>
        </div>

        <div className="border-b border-border-default">
          <nav className="flex gap-8">
            {(["all", "mandatory", "optional"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`border-b-2 pb-3 text-sm font-medium ${
                  filter === tab ? "border-brand-navy text-brand-navy" : "border-transparent text-text-secondary"
                }`}
              >
                {copy.tabs[tab]}
              </button>
            ))}
          </nav>
        </div>

        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : filtered.length === 0 ? (
          <EmptyState message={copy.empty} />
        ) : (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                <tr>
                  <th className="p-3">{copy.code}</th>
                  <th className="p-3">{copy.title}</th>
                  <th className="p-3">{copy.type}</th>
                  <th className="p-3">{copy.lessons}</th>
                  <th className="p-3">{copy.status}</th>
                  <th className="p-3">{copy.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {filtered.map((c) => (
                  <tr key={c.id}>
                    <td className="p-3 text-text-secondary">{c.code}</td>
                    <td className="p-3 font-semibold">{c.title}</td>
                    <td className="p-3">{c.is_mandatory ? copy.mandatory : copy.optional}</td>
                    <td className="p-3">{c.lessons_count ?? 0}</td>
                    <td className="p-3">{c.status}</td>
                    <td className="p-3 space-x-3">
                      <button
                        type="button"
                        onClick={() =>
                          setModal({
                            id: c.id,
                            code: c.code,
                            title_id: c.title_id || c.title,
                            title_en: c.title_en || c.title,
                            is_mandatory: c.is_mandatory,
                          })
                        }
                        className="text-action-link hover:underline"
                      >
                        {copy.edit}
                      </button>
                      {c.status !== "published" && (
                        <button
                          type="button"
                          onClick={() => handlePublish(c.id)}
                          className="text-emerald-700 hover:underline"
                        >
                          {copy.publish}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {modal && (
          <ModalForm
            title={modal.id ? copy.edit : copy.add}
            isOpen={!!modal}
            onClose={() => setModal(null)}
            onSubmit={handleSave}
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.code}</label>
              <input
                type="text"
                disabled={!!modal.id}
                value={modal.code}
                onChange={(e) => setModal({ ...modal, code: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm disabled:bg-[#F3F4F6]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.title} (ID)</label>
              <input
                type="text"
                value={modal.title_id}
                onChange={(e) => setModal({ ...modal, title_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.title} (EN)</label>
              <input
                type="text"
                value={modal.title_en}
                onChange={(e) => setModal({ ...modal, title_en: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={modal.is_mandatory}
                onChange={(e) => setModal({ ...modal, is_mandatory: e.target.checked })}
              />
              <span>{copy.mandatory}</span>
            </label>
          </ModalForm>
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </HrShell>
  );
}
