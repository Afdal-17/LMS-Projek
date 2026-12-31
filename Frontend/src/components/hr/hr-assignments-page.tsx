"use client";

import { useEffect, useState } from "react";
import { HrShell } from "./hr-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { ModalForm } from "@/components/ui/modal-form";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { learningPathService } from "@/lib/learningPathService";
import { organizationService } from "@/lib/organizationService";
import { courseService } from "@/lib/courseService";
import { getApiErrorMessage } from "@/lib/api";
import { useSubmitLock } from "@/lib/useSubmitLock";

interface EmpOpt {
  id: string;
  full_name: string;
}

interface CourseOpt {
  id: string;
  title: string;
}

interface AssignmentRow {
  id: string;
  employee_id?: string;
  employee?: { id: string; full_name: string } | null;
  learning_path?: { id: string; title_id?: string; title_en?: string } | null;
  item_type?: string;
  item_id?: string | null;
  status: string;
  due_at?: string | null;
}

const translations = {
  id: {
    pageTitle: "Penugasan Pelatihan",
    subtitle: "Buat dan pantau penugasan pelatihan karyawan.",
    add: "Buat Penugasan",
    emp: "Karyawan",
    course: "Kursus / Materi",
    due: "Tenggat",
    status: "Status",
    type: "Jenis",
    action: "Aksi",
    remind: "Ingatkan",
    complete: "Tandai Selesai",
    del: "Hapus",
    reminded: "Pengingat berhasil dikirim.",
    completedMsg: "Penugasan ditandai selesai.",
    deletedMsg: "Penugasan berhasil dihapus.",
    statuses: {
      assigned: "Ditugaskan",
      in_progress: "Berjalan",
      completed: "Selesai",
      overdue: "Terlambat",
    } as Record<string, string>,
    empty: "Belum ada penugasan pelatihan.",
    loading: "Memuat penugasan...",
    saved: "Penugasan berhasil dibuat.",
    failed: "Gagal memproses penugasan.",
  },
  en: {
    pageTitle: "Training Assignments",
    subtitle: "Create and monitor employee training assignments.",
    add: "New Assignment",
    emp: "Employee",
    course: "Course / Material",
    due: "Due Date",
    status: "Status",
    type: "Type",
    action: "Action",
    remind: "Remind",
    complete: "Mark Complete",
    del: "Delete",
    reminded: "Reminder sent successfully.",
    completedMsg: "Assignment marked as completed.",
    deletedMsg: "Assignment deleted successfully.",
    statuses: {
      assigned: "Assigned",
      in_progress: "In progress",
      completed: "Completed",
      overdue: "Overdue",
    } as Record<string, string>,
    empty: "No training assignments yet.",
    loading: "Loading assignments...",
    saved: "Assignment created successfully.",
    failed: "Failed to process assignment.",
  },
} as const;

export default function HrAssignmentsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [employees, setEmployees] = useState<EmpOpt[]>([]);
  const [courses, setCourses] = useState<CourseOpt[]>([]);
  const [rows, setRows] = useState<AssignmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");
  const [modal, setModal] = useState<{ employee_id: string; item_id: string; due_at: string } | null>(null);
  const { locked, run } = useSubmitLock();
  const [deleting, setDeleting] = useState<{ id: string; label: string } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [empRes, cRes, aRes] = await Promise.all([
        organizationService.getEmployees({ per_page: 100 }),
        courseService.getCourses({ per_page: 100 }).catch(() => ({ data: [] })),
        learningPathService.getLearningAssignments({ per_page: 100 }).catch(() => ({ data: [] })),
      ]);
      setEmployees(empRes?.data ?? []);
      setCourses(cRes?.data ?? []);
      setRows(aRes?.data ?? []);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const handleCreate = async () => {
    if (!modal || !modal.employee_id) return;
    try {
      await learningPathService.createAssignment({
        employee_id: modal.employee_id,
        assignment_source: "manual",
        item_type: "course",
        item_id: modal.item_id || null,
        is_mandatory: true,
        due_at: modal.due_at || null,
      });
      setModal(null);
      setNoticeType("success");
      setNotice(copy.saved);
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const handleAction = async (kind: "remind" | "complete" | "delete", id: string) => {
    try {
      if (kind === "remind") {
        await learningPathService.remindAssignment(id);
        setNotice(copy.reminded);
      } else if (kind === "complete") {
        await learningPathService.markCompleted(id);
        setNotice(copy.completedMsg);
      } else {
        await learningPathService.deleteAssignment(id);
        setNotice(copy.deletedMsg);
      }
      setNoticeType("success");
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const courseTitleMap = new Map(courses.map((c) => [c.id, c.title]));

  return (
    <HrShell activePage="assignments" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>
        <button
          type="button"
          onClick={() =>
            setModal({
              employee_id: employees[0]?.id || "",
              item_id: courses[0]?.id || "",
              due_at: "",
            })
          }
          className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar"
        >
          {copy.add}
        </button>

        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : rows.length === 0 ? (
          <EmptyState message={copy.empty} />
        ) : (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                <tr>
                  <th className="p-3">{copy.emp}</th>
                  <th className="p-3">{copy.course}</th>
                  <th className="p-3">{copy.type}</th>
                  <th className="p-3">{copy.status}</th>
                  <th className="p-3">{copy.due}</th>
                  <th className="p-3">{copy.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {rows.map((r) => {
                  const lpTitle =
                    locale === "en"
                      ? r.learning_path?.title_en || r.learning_path?.title_id
                      : r.learning_path?.title_id || r.learning_path?.title_en;
                  const title = (r.item_id ? courseTitleMap.get(r.item_id) : undefined) || lpTitle || "—";
                  return (
                    <tr key={r.id}>
                      <td className="p-3 font-medium">{r.employee?.full_name || "—"}</td>
                      <td className="p-3">{title}</td>
                      <td className="p-3 text-text-secondary">{r.item_type || "course"}</td>
                      <td className="p-3">
                        <span
                          className={`rounded-sm px-2 py-0.5 text-xs ${
                            r.status === "completed"
                              ? "bg-emerald-50 text-emerald-700"
                              : r.status === "overdue"
                                ? "bg-red-50 text-red-700"
                                : "bg-[#F3F4F6] text-text-secondary"
                          }`}
                        >
                          {copy.statuses[r.status] ?? r.status}
                        </span>
                      </td>
                      <td className="p-3 text-text-secondary">{r.due_at ? new Date(r.due_at).toLocaleDateString() : "—"}</td>
                      <td className="p-3 space-x-3 whitespace-nowrap">
                        {r.status !== "completed" && (
                          <>
                            <button
                              type="button"
                              onClick={() => void run(() => handleAction("remind", r.id))}
                              disabled={locked}
                              className="text-action-link hover:underline disabled:opacity-50"
                            >
                              {copy.remind}
                            </button>
                            <button
                              type="button"
                              onClick={() => void run(() => handleAction("complete", r.id))}
                              disabled={locked}
                              className="text-emerald-700 hover:underline disabled:opacity-50"
                            >
                              {copy.complete}
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => setDeleting({ id: r.id, label: `${r.employee?.full_name || "—"} — ${title}` })}
                          disabled={locked}
                          className="text-red-600 hover:underline disabled:opacity-50"
                        >
                          {copy.del}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {modal && (
          <ModalForm title={copy.add} isOpen={!!modal} onClose={() => setModal(null)} onSubmit={handleCreate}>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.emp}</label>
              <select
                value={modal.employee_id}
                onChange={(e) => setModal({ ...modal, employee_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
              >
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.course}</label>
              <select
                value={modal.item_id}
                onChange={(e) => setModal({ ...modal, item_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.due}</label>
              <input
                type="date"
                value={modal.due_at}
                onChange={(e) => setModal({ ...modal, due_at: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
          </ModalForm>
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
        {deleting && (
          <ConfirmModal
            danger
            itemLabel={deleting.label}
            onConfirm={() => handleAction("delete", deleting.id)}
            onClose={() => setDeleting(null)}
          />
        )}
      </div>
    </HrShell>
  );
}
