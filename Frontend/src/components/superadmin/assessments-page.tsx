"use client";

import { useEffect, useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { ModalForm } from "@/components/ui/modal-form";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { assessmentService } from "@/lib/assessmentService";
import { courseService } from "@/lib/courseService";
import { competencyService } from "@/lib/competencyService";
import { organizationService } from "@/lib/organizationService";
import { getApiErrorMessage } from "@/lib/api";

interface AssessmentRow {
  id: string;
  code: string;
  title_id: string;
  title_en?: string;
  passing_grade: number;
  time_limit_minutes: number;
  max_attempts: number;
  randomize_questions?: boolean;
  randomize_options?: boolean;
  show_answer_review?: boolean;
  remedial_course_id?: string | null;
  status: string;
}

interface EssayAnswerRow {
  question_id: string;
  prompt: string;
  max_points: number;
  essay_answer_text: string;
  score_awarded: number;
}

interface ResultRow {
  id: string;
  name: string;
  assessment: string;
  attempt: number;
  score: number;
  status?: string;
  result: string;
  date: string;
  essay_answers?: EssayAnswerRow[];
}

interface QuestionOptionInput {
  option_text_id: string;
  option_text_en?: string;
  is_correct: boolean;
  sequence_order: number;
}

interface QuestionRow {
  id: string;
  assessment_id: string;
  assessment?: string;
  question_type: string;
  prompt_id: string;
  prompt_en?: string;
  competency_id?: string | null;
  competency_name_id?: string | null;
  competency_name_en?: string | null;
  difficulty_level?: string | null;
  points: number;
  sequence_order: number;
  is_active: boolean;
  options?: QuestionOptionInput[];
}

interface RemedialRow {
  id: string;
  employee_id: string;
  name?: string;
  assessment_id: string;
  assessment?: string;
  last_score?: number | null;
  due_at?: string | null;
  status: string;
}

const translations = {
  id: {
    pageTitle: "Manajemen Asesmen",
    subtitle: "Kelola daftar asesmen dan tinjau hasil ujian seluruh karyawan.",
    tabs: { list: "Daftar Asesmen", bank: "Bank Soal", results: "Hasil Asesmen", remedial: "Remedial" },
    add: "Tambah Asesmen",
    edit: "Ubah",
    del: "Hapus",
    columns: { code: "Kode", title: "Judul", pass: "Nilai Lulus", time: "Durasi", attempts: "Maks. Percobaan", status: "Status", action: "Aksi" },
    resCols: { name: "Karyawan", assessment: "Asesmen", attempt: "Percobaan", score: "Skor", result: "Hasil", date: "Tanggal" },
    addQuestion: "Tambah soal",
    editQuestion: "Ubah Soal",
    bankCols: { question: "Pertanyaan", type: "Tipe", competency: "Kompetensi", level: "Tingkat", status: "Status", action: "Aksi" },
    qTypes: { multiple_choice: "Pilihan ganda", essay: "Uraian", true_false: "Benar / Salah" },
    difficulty: { basic: "Dasar", intermediate: "Menengah", advanced: "Mahir" },
    qActive: "Aktif",
    qDraft: "Draf",
    emptyBank: "Belum ada soal.",
    fAssessment: "Asesmen",
    fPromptId: "Pertanyaan (ID)",
    fPromptEn: "Pertanyaan (EN)",
    fCompetency: "Kompetensi",
    fLevel: "Tingkat",
    fPoints: "Poin",
    fSequence: "Urutan",
    fStatus: "Status",
    noCompetency: "Tanpa kompetensi",
    addRemedial: "Tambah remedial",
    editRemedial: "Ubah Remedial",
    remCols: { name: "Nama", assessment: "Asesmen", score: "Nilai terakhir", due: "Tenggat ulang", status: "Status", action: "Aksi" },
    remStatus: { scheduled: "Dijadwalkan", unscheduled: "Belum dijadwalkan" },
    fEmployee: "Karyawan",
    fDue: "Tenggat ulang",
    emptyRemedial: "Belum ada remedial.",
    empty: "Belum ada asesmen.",
    emptyRes: "Belum ada hasil asesmen.",
    loading: "Memuat data...",
    saved: "Asesmen berhasil disimpan.",
    deleted: "Asesmen berhasil dihapus.",
    failed: "Gagal memproses data asesmen.",
  },
  en: {
    pageTitle: "Assessment Management",
    subtitle: "Manage assessments and review employee test results.",
    tabs: { list: "Assessments", bank: "Question Bank", results: "Results", remedial: "Remedial" },
    add: "Add Assessment",
    edit: "Edit",
    del: "Delete",
    columns: { code: "Code", title: "Title", pass: "Passing Grade", time: "Time Limit", attempts: "Max Attempts", status: "Status", action: "Action" },
    resCols: { name: "Employee", assessment: "Assessment", attempt: "Attempt", score: "Score", result: "Result", date: "Date" },
    addQuestion: "Add question",
    editQuestion: "Edit Question",
    bankCols: { question: "Question", type: "Type", competency: "Competency", level: "Level", status: "Status", action: "Action" },
    qTypes: { multiple_choice: "Multiple choice", essay: "Essay", true_false: "True / False" },
    difficulty: { basic: "Basic", intermediate: "Intermediate", advanced: "Advanced" },
    qActive: "Active",
    qDraft: "Draft",
    emptyBank: "No questions yet.",
    fAssessment: "Assessment",
    fPromptId: "Question (ID)",
    fPromptEn: "Question (EN)",
    fCompetency: "Competency",
    fLevel: "Level",
    fPoints: "Points",
    fSequence: "Order",
    fStatus: "Status",
    noCompetency: "No competency",
    addRemedial: "Add remedial",
    editRemedial: "Edit Remedial",
    remCols: { name: "Name", assessment: "Assessment", score: "Last score", due: "Reschedule", status: "Status", action: "Action" },
    remStatus: { scheduled: "Scheduled", unscheduled: "Unscheduled" },
    fEmployee: "Employee",
    fDue: "Reschedule due",
    emptyRemedial: "No remedials yet.",
    empty: "No assessments yet.",
    emptyRes: "No assessment results yet.",
    loading: "Loading data...",
    saved: "Assessment saved successfully.",
    deleted: "Assessment deleted successfully.",
    failed: "Failed to process assessment data.",
  },
} as const;

export default function SuperadminAssessmentsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"list" | "bank" | "results" | "remedial">("list");
  const [assessments, setAssessments] = useState<AssessmentRow[]>([]);
  const [results, setResults] = useState<ResultRow[]>([]);
  const [courses, setCourses] = useState<Array<{ id: string; title: string }>>([]);
  const [questions, setQuestions] = useState<QuestionRow[]>([]);
  const [remedials, setRemedials] = useState<RemedialRow[]>([]);
  const [competencies, setCompetencies] = useState<Array<{ id: string; name_id?: string; name_en?: string; name?: string }>>([]);
  const [employees, setEmployees] = useState<Array<{ id: string; full_name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [tabLoading, setTabLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");
  const [deleting, setDeleting] = useState<{ id: string; label: string; kind: "assessment" | "question" } | null>(null);
  const [gradingRow, setGradingRow] = useState<ResultRow | null>(null);
  const [essayScores, setEssayScores] = useState<Record<string, number>>({});
  const [questionModal, setQuestionModal] = useState<{
    id?: string;
    assessment_id: string;
    question_type: string;
    prompt_id: string;
    prompt_en: string;
    competency_id: string;
    difficulty_level: string;
    points: number;
    sequence_order: number;
    is_active: boolean;
    options: QuestionOptionInput[];
  } | null>(null);
  const [remedialModal, setRemedialModal] = useState<{
    id?: string;
    employee_id: string;
    assessment_id: string;
    due_at: string;
    status: string;
  } | null>(null);
  const [modal, setModal] = useState<{
    id?: string;
    code: string;
    title_id: string;
    title_en: string;
    passing_grade: number;
    time_limit_minutes: number;
    max_attempts: number;
    randomize_questions: boolean;
    randomize_options: boolean;
    show_answer_review: boolean;
    remedial_course_id: string;
    status: "draft" | "published" | "archived";
  } | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [aRes, rRes, cRes] = await Promise.all([
        assessmentService.getAssessments({ per_page: 100 }),
        assessmentService.getResults({ per_page: 50 }).catch(() => ({ data: [] })),
        courseService.getCourses({ per_page: 100 }).catch(() => ({ data: [] })),
      ]);
      setAssessments(aRes?.data ?? []);
      setResults(rRes?.data ?? []);
      setCourses(cRes?.data ?? []);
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

  // Muat data tab Bank Soal & Remedial saat pertama dibuka.
  useEffect(() => {
    if (activeTab !== "bank" && activeTab !== "remedial") return;
    let cancelled = false;
    const load = async () => {
      setTabLoading(true);
      try {
        if (activeTab === "bank") {
          const [qRes, cRes] = await Promise.all([
            assessmentService.getQuestions({ per_page: 100 }),
            competencies.length > 0
              ? Promise.resolve({ data: competencies })
              : competencyService.getCompetencies({ per_page: 100 }).catch(() => ({ data: [] })),
          ]);
          if (cancelled) return;
          setQuestions(qRes?.data ?? []);
          setCompetencies((cRes?.data ?? []) as typeof competencies);
        } else {
          const [rRes, eRes] = await Promise.all([
            assessmentService.getRemedials({ per_page: 100 }).catch(() => ({ data: [] })),
            organizationService.getEmployees({ per_page: 100 }).catch(() => ({ data: [] })),
          ]);
          if (cancelled) return;
          setRemedials(rRes?.data ?? []);
          setEmployees(eRes?.data ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setNoticeType("warning");
          setNotice(getApiErrorMessage(err, copy.failed));
        }
      } finally {
        if (!cancelled) setTabLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const saveAssessment = async () => {
    if (!modal) return;
    const payload = {
      ...modal,
      remedial_course_id: modal.remedial_course_id || null,
    };
    try {
      if (modal.id) {
        await assessmentService.updateAssessment(modal.id, payload);
      } else {
        await assessmentService.createAssessment(payload);
      }
      setModal(null);
      setNoticeType("success");
      setNotice(copy.saved);
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await assessmentService.deleteAssessment(id);
      setNoticeType("success");
      setNotice(copy.deleted);
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const handleSaveGrades = async () => {
    if (!gradingRow) return;
    try {
      const grades = (gradingRow.essay_answers ?? []).map((ea) => ({
        question_id: ea.question_id,
        score_awarded: Number(essayScores[ea.question_id] ?? ea.score_awarded ?? 0),
      }));
      await assessmentService.gradeAttempt(gradingRow.id, grades);
      setGradingRow(null);
      setNoticeType("success");
      setNotice(locale === "id" ? "Nilai essay berhasil disimpan." : "Essay grades saved.");
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const saveQuestion = async () => {
    if (!questionModal) return;
    try {
      const cleanedOptions =
        questionModal.question_type === "essay"
          ? []
          : questionModal.options
              .filter((o) => o.option_text_id.trim() !== "")
              .map((o, idx) => ({
                option_text_id: o.option_text_id.trim(),
                option_text_en: (o.option_text_en || o.option_text_id).trim(),
                is_correct: Boolean(o.is_correct),
                sequence_order: idx + 1,
              }));

      const payload = {
        assessment_id: questionModal.assessment_id,
        competency_id: questionModal.competency_id || null,
        difficulty_level: questionModal.difficulty_level || null,
        question_type: questionModal.question_type,
        prompt_id: questionModal.prompt_id,
        prompt_en: questionModal.prompt_en || questionModal.prompt_id,
        points: questionModal.points,
        sequence_order: questionModal.sequence_order,
        is_active: questionModal.is_active,
        options: cleanedOptions,
      };
      if (questionModal.id) {
        await assessmentService.updateQuestion(questionModal.id, payload);
      } else {
        await assessmentService.createQuestion(payload);
      }
      setQuestionModal(null);
      setNoticeType("success");
      setNotice(locale === "id" ? "Soal berhasil disimpan." : "Question saved successfully.");
      const qRes = await assessmentService.getQuestions({ per_page: 100 });
      setQuestions(qRes?.data ?? []);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const deleteQuestion = async (id: string) => {
    try {
      await assessmentService.deleteQuestion(id);
      setNoticeType("success");
      setNotice(locale === "id" ? "Soal berhasil dihapus." : "Question deleted successfully.");
      setQuestions((prev) => prev.filter((q) => q.id !== id));
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const saveRemedial = async () => {
    if (!remedialModal) return;
    try {
      if (remedialModal.id) {
        await assessmentService.updateRemedial(remedialModal.id, {
          due_at: remedialModal.due_at || null,
          status: remedialModal.status,
        });
      } else {
        await assessmentService.createRemedial({
          employee_id: remedialModal.employee_id,
          assessment_id: remedialModal.assessment_id,
          due_at: remedialModal.due_at || null,
          status: remedialModal.status,
        });
      }
      setRemedialModal(null);
      setNoticeType("success");
      setNotice(locale === "id" ? "Remedial berhasil disimpan." : "Remedial saved successfully.");
      const rRes = await assessmentService.getRemedials({ per_page: 100 });
      setRemedials(rRes?.data ?? []);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  return (
    <SuperadminShell activePage="assessments" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>
        <div className="border-b border-border-default">
          <nav className="flex gap-8">
            {(["list", "bank", "results", "remedial"] as const).map((tab) => (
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

        {activeTab === "list" && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() =>
                setModal({
                  code: "",
                  title_id: "",
                  title_en: "",
                  passing_grade: 75,
                  time_limit_minutes: 30,
                  max_attempts: 3,
                  randomize_questions: false,
                  randomize_options: false,
                  show_answer_review: true,
                  remedial_course_id: "",
                  status: "draft",
                })
              }
              className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar"
            >
              {copy.add}
            </button>

            {loading ? (
              <p className="text-sm text-text-secondary">{copy.loading}</p>
            ) : assessments.length === 0 ? (
              <EmptyState message={copy.empty} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.columns.code}</th>
                      <th className="p-3">{copy.columns.title}</th>
                      <th className="p-3">{copy.columns.pass}</th>
                      <th className="p-3">{copy.columns.time}</th>
                      <th className="p-3">{copy.columns.attempts}</th>
                      <th className="p-3">{copy.columns.status}</th>
                      <th className="p-3">{copy.columns.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {assessments.map((a) => (
                      <tr key={a.id}>
                        <td className="p-3 text-text-secondary">{a.code}</td>
                        <td className="p-3 font-semibold">{locale === "en" ? a.title_en || a.title_id : a.title_id}</td>
                        <td className="p-3">{a.passing_grade}</td>
                        <td className="p-3">{a.time_limit_minutes}m</td>
                        <td className="p-3">{a.max_attempts}</td>
                        <td className="p-3">{a.status}</td>
                        <td className="p-3 space-x-3">
                          <button
                            type="button"
                            onClick={() =>
                              setModal({
                                id: a.id,
                                code: a.code,
                                title_id: a.title_id,
                                title_en: a.title_en || a.title_id,
                                passing_grade: Number(a.passing_grade),
                                time_limit_minutes: Number(a.time_limit_minutes),
                                max_attempts: Number(a.max_attempts),
                                randomize_questions: Boolean(a.randomize_questions),
                                randomize_options: Boolean(a.randomize_options),
                                show_answer_review: a.show_answer_review ?? true,
                                remedial_course_id: a.remedial_course_id ?? "",
                                status: a.status as "draft" | "published" | "archived",
                              })
                            }
                            className="text-action-link hover:underline"
                          >
                            {copy.edit}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleting({
                                id: a.id,
                                label: locale === "en" ? a.title_en || a.title_id : a.title_id,
                                kind: "assessment",
                              })
                            }
                            className="text-red-600 hover:underline"
                          >
                            {copy.del}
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

        {activeTab === "bank" && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() =>
                setQuestionModal({
                  assessment_id: assessments[0]?.id ?? "",
                  question_type: "multiple_choice",
                  prompt_id: "",
                  prompt_en: "",
                  competency_id: "",
                  difficulty_level: "basic",
                  points: 1,
                  sequence_order: questions.length + 1,
                  is_active: true,
                  options: [
                    { option_text_id: "", option_text_en: "", is_correct: true, sequence_order: 1 },
                    { option_text_id: "", option_text_en: "", is_correct: false, sequence_order: 2 },
                  ],
                })
              }
              className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar"
            >
              {copy.addQuestion}
            </button>
            {tabLoading ? (
              <p className="text-sm text-text-secondary">{copy.loading}</p>
            ) : questions.length === 0 ? (
              <EmptyState message={copy.emptyBank} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[860px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.bankCols.question}</th>
                      <th className="p-3">{copy.bankCols.type}</th>
                      <th className="p-3">{copy.bankCols.competency}</th>
                      <th className="p-3">{copy.bankCols.level}</th>
                      <th className="p-3">{copy.bankCols.status}</th>
                      <th className="p-3">{copy.bankCols.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {questions.map((q) => (
                      <tr key={q.id}>
                        <td className="p-3 font-semibold">
                          {locale === "en" ? q.prompt_en || q.prompt_id : q.prompt_id}
                        </td>
                        <td className="p-3 text-text-secondary">{copy.qTypes[q.question_type as keyof typeof copy.qTypes] ?? q.question_type}</td>
                        <td className="p-3 text-text-secondary">
                          {locale === "en"
                            ? q.competency_name_en || q.competency_name_id || copy.noCompetency
                            : q.competency_name_id || q.competency_name_en || copy.noCompetency}
                        </td>
                        <td className="p-3 text-text-secondary">
                          {q.difficulty_level ? copy.difficulty[q.difficulty_level as keyof typeof copy.difficulty] ?? q.difficulty_level : "—"}
                        </td>
                        <td className="p-3">
                          <span
                            className={`rounded-sm px-2 py-0.5 text-xs ${
                              q.is_active ? "bg-emerald-50 text-emerald-700" : "bg-[#F3F4F6] text-text-secondary"
                            }`}
                          >
                            {q.is_active ? copy.qActive : copy.qDraft}
                          </span>
                        </td>
                        <td className="p-3 space-x-3">
                          <button
                            type="button"
                            onClick={() =>
                              setQuestionModal({
                                id: q.id,
                                assessment_id: q.assessment_id,
                                question_type: q.question_type,
                                prompt_id: q.prompt_id,
                                prompt_en: q.prompt_en || "",
                                competency_id: q.competency_id || "",
                                difficulty_level: q.difficulty_level || "basic",
                                points: q.points,
                                sequence_order: q.sequence_order,
                                is_active: q.is_active,
                                options:
                                  q.options && q.options.length > 0
                                    ? q.options
                                    : [
                                        { option_text_id: "", option_text_en: "", is_correct: true, sequence_order: 1 },
                                        { option_text_id: "", option_text_en: "", is_correct: false, sequence_order: 2 },
                                      ],
                              })
                            }
                            className="text-action-link hover:underline"
                          >
                            {copy.edit}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDeleting({
                                id: q.id,
                                label: (locale === "en" ? q.prompt_en || q.prompt_id : q.prompt_id) || q.id,
                                kind: "question",
                              })
                            }
                            className="text-red-600 hover:underline"
                          >
                            {copy.del}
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

        {activeTab === "results" &&
          (results.length === 0 ? (
            <EmptyState message={copy.emptyRes} />
          ) : (
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                  <tr>
                    <th className="p-3">{copy.resCols.name}</th>
                    <th className="p-3">{copy.resCols.assessment}</th>
                    <th className="p-3">{copy.resCols.attempt}</th>
                    <th className="p-3">{copy.resCols.score}</th>
                    <th className="p-3">{copy.resCols.result}</th>
                    <th className="p-3">{copy.resCols.date}</th>
                    <th className="p-3">{copy.columns.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {results.map((r) => (
                    <tr key={r.id}>
                      <td className="p-3 font-medium">{r.name}</td>
                      <td className="p-3">{r.assessment}</td>
                      <td className="p-3">{r.attempt}</td>
                      <td className="p-3">{r.score}</td>
                      <td className="p-3">
                        <span
                          className={`rounded-sm px-2 py-0.5 text-xs ${
                            r.result === "pass"
                              ? "bg-emerald-50 text-emerald-700"
                              : r.result === "pending"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-red-50 text-red-600"
                          }`}
                        >
                          {r.status === "pending_manual_grading" ? (locale === "id" ? "Menunggu Penilaian" : "Pending Grading") : r.result}
                        </span>
                      </td>
                      <td className="p-3 text-text-secondary">{r.date}</td>
                      <td className="p-3">
                        {r.status === "pending_manual_grading" && (r.essay_answers?.length ?? 0) > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              const initial: Record<string, number> = {};
                              for (const ea of r.essay_answers ?? []) {
                                initial[ea.question_id] = ea.score_awarded ?? 0;
                              }
                              setEssayScores(initial);
                              setGradingRow(r);
                            }}
                            className="text-action-link hover:underline"
                          >
                            {locale === "id" ? "Nilai Essay" : "Grade Essay"}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}

        {activeTab === "remedial" && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() =>
                setRemedialModal({
                  employee_id: employees[0]?.id ?? "",
                  assessment_id: assessments[0]?.id ?? "",
                  due_at: "",
                  status: "unscheduled",
                })
              }
              className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar"
            >
              {copy.addRemedial}
            </button>
            {tabLoading ? (
              <p className="text-sm text-text-secondary">{copy.loading}</p>
            ) : remedials.length === 0 ? (
              <EmptyState message={copy.emptyRemedial} />
            ) : (
              <div className="overflow-x-auto border-y border-border-default">
                <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                  <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                    <tr>
                      <th className="p-3">{copy.remCols.name}</th>
                      <th className="p-3">{copy.remCols.assessment}</th>
                      <th className="p-3">{copy.remCols.score}</th>
                      <th className="p-3">{copy.remCols.due}</th>
                      <th className="p-3">{copy.remCols.status}</th>
                      <th className="p-3">{copy.remCols.action}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-default">
                    {remedials.map((r) => (
                      <tr key={r.id}>
                        <td className="p-3 font-semibold">{r.name || "—"}</td>
                        <td className="p-3 text-text-secondary">{r.assessment || "—"}</td>
                        <td className="p-3">{r.last_score ?? "—"}</td>
                        <td className="p-3 text-text-secondary">
                          {r.due_at ? new Date(r.due_at).toLocaleDateString() : "—"}
                        </td>
                        <td className="p-3">
                          <span
                            className={`rounded-sm px-2 py-0.5 text-xs ${
                              r.status === "scheduled"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {copy.remStatus[r.status as keyof typeof copy.remStatus] ?? r.status}
                          </span>
                        </td>
                        <td className="p-3">
                          <button
                            type="button"
                            onClick={() =>
                              setRemedialModal({
                                id: r.id,
                                employee_id: r.employee_id,
                                assessment_id: r.assessment_id,
                                due_at: r.due_at || "",
                                status: r.status,
                              })
                            }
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
            )}
          </div>
        )}

        {modal && (
          <ModalForm title={modal.id ? copy.edit : copy.add} isOpen={!!modal} onClose={() => setModal(null)} onSubmit={saveAssessment}>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.columns.code}</label>
              <input
                type="text"
                value={modal.code}
                onChange={(e) => setModal({ ...modal, code: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.columns.title} (ID)</label>
              <input
                type="text"
                value={modal.title_id}
                onChange={(e) => setModal({ ...modal, title_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.columns.title} (EN)</label>
              <input
                type="text"
                value={modal.title_en}
                onChange={(e) => setModal({ ...modal, title_en: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.columns.pass}</label>
                <input
                  type="number"
                  value={modal.passing_grade}
                  onChange={(e) => setModal({ ...modal, passing_grade: Number(e.target.value) })}
                  className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.columns.time}</label>
                <input
                  type="number"
                  value={modal.time_limit_minutes}
                  onChange={(e) => setModal({ ...modal, time_limit_minutes: Number(e.target.value) })}
                  className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.columns.attempts}</label>
                <input
                  type="number"
                  value={modal.max_attempts}
                  onChange={(e) => setModal({ ...modal, max_attempts: Number(e.target.value) })}
                  className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.columns.status}</label>
              <select
                value={modal.status}
                onChange={(e) => setModal({ ...modal, status: e.target.value as "draft" | "published" | "archived" })}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
              >
                <option value="draft">draft</option>
                <option value="published">published</option>
                <option value="archived">archived</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">
                {locale === "id" ? "Kursus Remedial (Opsional)" : "Remedial Course (Optional)"}
              </label>
              <select
                value={modal.remedial_course_id}
                onChange={(e) => setModal({ ...modal, remedial_course_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
              >
                <option value="">{locale === "id" ? "Tidak ada" : "None"}</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2 pt-1 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={modal.randomize_questions}
                  onChange={(e) => setModal({ ...modal, randomize_questions: e.target.checked })}
                />
                <span>{locale === "id" ? "Acak urutan pertanyaan" : "Randomize question order"}</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={modal.randomize_options}
                  onChange={(e) => setModal({ ...modal, randomize_options: e.target.checked })}
                />
                <span>{locale === "id" ? "Acak pilihan jawaban" : "Randomize answer options"}</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={modal.show_answer_review}
                  onChange={(e) => setModal({ ...modal, show_answer_review: e.target.checked })}
                />
                <span>{locale === "id" ? "Izinkan review jawaban" : "Allow answer review"}</span>
              </label>
            </div>
          </ModalForm>
        )}

        {gradingRow && (
          <ModalForm
            title={locale === "id" ? `Penilaian Essay: ${gradingRow.name}` : `Essay Grading: ${gradingRow.name}`}
            isOpen={!!gradingRow}
            onClose={() => setGradingRow(null)}
            onSubmit={handleSaveGrades}
          >
            <div className="space-y-4">
              {(gradingRow.essay_answers ?? []).map((ea) => (
                <div key={ea.question_id} className="space-y-2 rounded-sm border border-border-default p-3 text-sm">
                  <p className="font-semibold text-text-primary">{ea.prompt}</p>
                  <p className="rounded-sm bg-[#F9FAFB] p-2 text-xs text-text-secondary">
                    {ea.essay_answer_text || (locale === "id" ? "(Tidak ada jawaban)" : "(No answer)")}
                  </p>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-text-secondary">
                      {locale === "id" ? `Skor (Maks. ${ea.max_points})` : `Score (Max ${ea.max_points})`}
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={ea.max_points}
                      value={essayScores[ea.question_id] ?? 0}
                      onChange={(e) =>
                        setEssayScores((prev) => ({
                          ...prev,
                          [ea.question_id]: Number(e.target.value),
                        }))
                      }
                      className="h-9 w-32 rounded-sm border border-border-default px-3 text-sm"
                    />
                  </div>
                </div>
              ))}
            </div>
          </ModalForm>
        )}

        {questionModal && (
          <ModalForm
            title={questionModal.id ? copy.editQuestion : copy.addQuestion}
            isOpen={!!questionModal}
            onClose={() => setQuestionModal(null)}
            onSubmit={saveQuestion}
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fAssessment}</label>
              <select
                value={questionModal.assessment_id}
                disabled={!!questionModal.id}
                onChange={(e) => setQuestionModal({ ...questionModal, assessment_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm disabled:bg-[#F3F4F6]"
              >
                <option value="">{locale === "id" ? "Pilih asesmen" : "Select assessment"}</option>
                {assessments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {locale === "en" ? a.title_en || a.title_id : a.title_id}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fPromptId}</label>
              <input
                type="text"
                value={questionModal.prompt_id}
                onChange={(e) => setQuestionModal({ ...questionModal, prompt_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fPromptEn}</label>
              <input
                type="text"
                value={questionModal.prompt_en}
                onChange={(e) => setQuestionModal({ ...questionModal, prompt_en: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.bankCols.type}</label>
                <select
                  value={questionModal.question_type}
                  onChange={(e) => {
                    const nextType = e.target.value;
                    const nextOptions =
                      nextType === "true_false"
                        ? [
                            { option_text_id: "Benar", option_text_en: "True", is_correct: true, sequence_order: 1 },
                            { option_text_id: "Salah", option_text_en: "False", is_correct: false, sequence_order: 2 },
                          ]
                        : nextType === "multiple_choice" && questionModal.options.length === 0
                          ? [
                              { option_text_id: "", option_text_en: "", is_correct: true, sequence_order: 1 },
                              { option_text_id: "", option_text_en: "", is_correct: false, sequence_order: 2 },
                            ]
                          : questionModal.options;
                    setQuestionModal({ ...questionModal, question_type: nextType, options: nextOptions });
                  }}
                  className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
                >
                  <option value="multiple_choice">{copy.qTypes.multiple_choice}</option>
                  <option value="essay">{copy.qTypes.essay}</option>
                  <option value="true_false">{copy.qTypes.true_false}</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fLevel}</label>
                <select
                  value={questionModal.difficulty_level}
                  onChange={(e) => setQuestionModal({ ...questionModal, difficulty_level: e.target.value })}
                  className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
                >
                  <option value="basic">{copy.difficulty.basic}</option>
                  <option value="intermediate">{copy.difficulty.intermediate}</option>
                  <option value="advanced">{copy.difficulty.advanced}</option>
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fCompetency}</label>
              <select
                value={questionModal.competency_id}
                onChange={(e) => setQuestionModal({ ...questionModal, competency_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
              >
                <option value="">{copy.noCompetency}</option>
                {competencies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {locale === "en" ? c.name_en || c.name_id || c.name : c.name_id || c.name_en || c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fPoints}</label>
                <input
                  type="number"
                  min={0}
                  value={questionModal.points}
                  onChange={(e) => setQuestionModal({ ...questionModal, points: Number(e.target.value) })}
                  className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fSequence}</label>
                <input
                  type="number"
                  min={0}
                  value={questionModal.sequence_order}
                  onChange={(e) => setQuestionModal({ ...questionModal, sequence_order: Number(e.target.value) })}
                  className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fStatus}</label>
                <select
                  value={questionModal.is_active ? "active" : "draft"}
                  onChange={(e) => setQuestionModal({ ...questionModal, is_active: e.target.value === "active" })}
                  className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
                >
                  <option value="active">{copy.qActive}</option>
                  <option value="draft">{copy.qDraft}</option>
                </select>
              </div>
            </div>

            {questionModal.question_type !== "essay" && (
              <div className="space-y-2.5 border-t border-border-default pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-text-secondary">
                    {locale === "id" ? "Pilihan Jawaban (pilih 1 jawaban benar)" : "Answer Options (select 1 correct answer)"}
                  </span>
                  {questionModal.question_type === "multiple_choice" && (
                    <button
                      type="button"
                      onClick={() =>
                        setQuestionModal({
                          ...questionModal,
                          options: [
                            ...questionModal.options,
                            {
                              option_text_id: "",
                              option_text_en: "",
                              is_correct: false,
                              sequence_order: questionModal.options.length + 1,
                            },
                          ],
                        })
                      }
                      className="text-xs font-medium text-action-link hover:underline"
                    >
                      + {locale === "id" ? "Tambah pilihan" : "Add option"}
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {questionModal.options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="correct-option"
                        checked={opt.is_correct}
                        title={locale === "id" ? "Tandai sebagai jawaban benar" : "Mark as correct answer"}
                        onChange={() =>
                          setQuestionModal({
                            ...questionModal,
                            options: questionModal.options.map((item, i) => ({
                              ...item,
                              is_correct: i === idx,
                            })),
                          })
                        }
                      />
                      <input
                        type="text"
                        value={opt.option_text_id}
                        placeholder={`${locale === "id" ? "Pilihan" : "Option"} ${idx + 1} (ID)`}
                        onChange={(e) =>
                          setQuestionModal({
                            ...questionModal,
                            options: questionModal.options.map((item, i) =>
                              i === idx ? { ...item, option_text_id: e.target.value } : item
                            ),
                          })
                        }
                        className="h-9 flex-1 rounded-sm border border-border-default px-2.5 text-xs"
                      />
                      <input
                        type="text"
                        value={opt.option_text_en || ""}
                        placeholder={`${locale === "id" ? "Pilihan" : "Option"} ${idx + 1} (EN)`}
                        onChange={(e) =>
                          setQuestionModal({
                            ...questionModal,
                            options: questionModal.options.map((item, i) =>
                              i === idx ? { ...item, option_text_en: e.target.value } : item
                            ),
                          })
                        }
                        className="h-9 flex-1 rounded-sm border border-border-default px-2.5 text-xs"
                      />
                      {questionModal.question_type === "multiple_choice" && questionModal.options.length > 2 && (
                        <button
                          type="button"
                          onClick={() =>
                            setQuestionModal({
                              ...questionModal,
                              options: questionModal.options.filter((_, i) => i !== idx),
                            })
                          }
                          className="text-xs text-red-600 hover:underline"
                        >
                          {copy.del}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </ModalForm>
        )}

        {remedialModal && (
          <ModalForm
            title={remedialModal.id ? copy.editRemedial : copy.addRemedial}
            isOpen={!!remedialModal}
            onClose={() => setRemedialModal(null)}
            onSubmit={saveRemedial}
          >
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fEmployee}</label>
              <select
                value={remedialModal.employee_id}
                disabled={!!remedialModal.id}
                onChange={(e) => setRemedialModal({ ...remedialModal, employee_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm disabled:bg-[#F3F4F6]"
              >
                <option value="">{locale === "id" ? "Pilih karyawan" : "Select employee"}</option>
                {employees.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fAssessment}</label>
              <select
                value={remedialModal.assessment_id}
                disabled={!!remedialModal.id}
                onChange={(e) => setRemedialModal({ ...remedialModal, assessment_id: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm disabled:bg-[#F3F4F6]"
              >
                <option value="">{locale === "id" ? "Pilih asesmen" : "Select assessment"}</option>
                {assessments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {locale === "en" ? a.title_en || a.title_id : a.title_id}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fDue}</label>
              <input
                type="date"
                value={remedialModal.due_at}
                onChange={(e) => setRemedialModal({ ...remedialModal, due_at: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.fStatus}</label>
              <select
                value={remedialModal.status}
                onChange={(e) => setRemedialModal({ ...remedialModal, status: e.target.value })}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
              >
                <option value="unscheduled">{copy.remStatus.unscheduled}</option>
                <option value="scheduled">{copy.remStatus.scheduled}</option>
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
              deleting.kind === "assessment" ? handleDelete(deleting.id) : deleteQuestion(deleting.id)
            }
            onClose={() => setDeleting(null)}
          />
        )}
      </div>
    </SuperadminShell>
  );
}
