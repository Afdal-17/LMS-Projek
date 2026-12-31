"use client";

import { useEffect, useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { Toast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/empty-error-state";
import { ModalForm } from "@/components/ui/modal-form";
import { assessmentService } from "@/lib/assessmentService";
import { getApiErrorMessage } from "@/lib/api";

interface AssessmentRow {
  id: string;
  code: string;
  title_id: string;
  title_en?: string;
  passing_grade: number;
  time_limit_minutes: number;
  max_attempts: number;
  status: string;
}

interface QuestionOption {
  id: string;
  option_text_id: string;
  option_text_en?: string;
}

interface QuestionRow {
  id: string;
  question_type: string;
  prompt_id: string;
  prompt_en?: string;
  points: number;
  options?: QuestionOption[];
}

const translations = {
  id: {
    pageTitle: "Asesmen",
    subtitle: "Ujian yang perlu Anda selesaikan.",
    title: "Judul",
    code: "Kode",
    duration: "Durasi",
    attempts: "Maks. Percobaan",
    passingScore: "Nilai kelulusan",
    action: "Aksi",
    start: "Mulai",
    loading: "Memuat daftar asesmen...",
    empty: "Belum ada asesmen yang tersedia.",
    loadFailed: "Gagal memuat daftar asesmen.",
    submitFailed: "Gagal mengirim jawaban asesmen.",
    submittedResult: (score: number, passed: boolean) =>
      `Asesmen selesai! Skor: ${score} (${passed ? "Lulus" : "Belum Lulus"}).`,
    minutes: (m: number) => `${m} menit`,
    modalTitle: (title: string) => `Ujian: ${title}`,
    essayPlaceholder: "Tulis jawaban Anda...",
    noQuestions: "Belum ada soal pada asesmen ini.",
    attemptsUsed: (used: number, max: number) => (max > 0 ? `${used} / ${max}` : `${used} / ∞`),
    latestScore: "Skor Terakhir",
    passedBadge: "Lulus",
    failedBadge: "Belum Lulus",
    pendingGradingBadge: "Menunggu Penilaian",
    submittedPending: "Asesmen berhasil dikirim! Menunggu penilaian manual untuk soal essay.",
    attemptsExhausted: "Batas percobaan tercapai",
    timeLeft: (secs: number) => {
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      return `Sisa waktu: ${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    },
    timeExpired: "Waktu ujian habis! Jawaban Anda dikirim otomatis.",
  },
  en: {
    pageTitle: "Assessments",
    subtitle: "Assessments you need to complete.",
    title: "Title",
    code: "Code",
    duration: "Duration",
    attempts: "Attempts",
    passingScore: "Passing score",
    action: "Action",
    start: "Start",
    loading: "Loading assessments...",
    empty: "No assessments available yet.",
    loadFailed: "Failed to load assessments.",
    submitFailed: "Failed to submit assessment answers.",
    submittedResult: (score: number, passed: boolean) =>
      `Assessment submitted! Score: ${score} (${passed ? "Passed" : "Failed"}).`,
    minutes: (m: number) => `${m} min`,
    modalTitle: (title: string) => `Assessment: ${title}`,
    essayPlaceholder: "Type your answer...",
    noQuestions: "No questions available in this assessment.",
    attemptsUsed: (used: number, max: number) => (max > 0 ? `${used} / ${max}` : `${used} / ∞`),
    latestScore: "Latest Score",
    passedBadge: "Passed",
    failedBadge: "Failed",
    pendingGradingBadge: "Pending Grading",
    submittedPending: "Assessment submitted! Waiting for manual grading of essay questions.",
    attemptsExhausted: "Attempt limit reached",
    timeLeft: (secs: number) => {
      const m = Math.floor(secs / 60);
      const s = secs % 60;
      return `Time left: ${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    },
    timeExpired: "Time is up! Submitting your answers automatically.",
  },
} as const;

export default function AssessmentsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [assessments, setAssessments] = useState<AssessmentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionNotice, setActionNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("warning");

  const [activeAttempt, setActiveAttempt] = useState<{
    attemptId: string;
    assessment: AssessmentRow;
    questions: QuestionRow[];
  } | null>(null);
  const [attemptSummaries, setAttemptSummaries] = useState<
    Record<string, { count: number; latestScore: number | null; passed: boolean; pendingGrading: boolean }>
  >({});
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, { optionId?: string; essay?: string }>>({});
  const copy = translations[locale];

  const loadAssessments = () => {
    setLoading(true);
    assessmentService
      .getAssessments({ status: "published" })
      .then(async (res) => {
        const list: AssessmentRow[] = res?.data ?? [];
        setAssessments(list);

        const summaryEntries = await Promise.all(
          list.map(async (a) => {
            try {
              const attRes = await assessmentService.getAttempts(a.id);
              const atts: Array<{ score?: number | null; status?: string }> = attRes?.data ?? [];
              const finished = atts.filter(
                (t) => t.status === "submitted" || t.status === "graded" || t.status === "passed" || t.status === "failed" || t.status === "pending_manual_grading"
              );
              const latest = finished[0];
              const pendingGrading = latest?.status === "pending_manual_grading";
              const latestScore =
                !pendingGrading && latest?.score !== null && latest?.score !== undefined
                  ? Number(latest.score)
                  : null;
              return [
                a.id,
                {
                  count: atts.length,
                  latestScore,
                  passed: latestScore !== null && latestScore >= Number(a.passing_grade),
                  pendingGrading,
                },
              ] as const;
            } catch {
              return [a.id, { count: 0, latestScore: null, passed: false, pendingGrading: false }] as const;
            }
          })
        );
        setAttemptSummaries(Object.fromEntries(summaryEntries));

        if (typeof window !== "undefined") {
          const targetId = new URLSearchParams(window.location.search).get("assessment_id");
          if (targetId) {
            const matched = list.find((a) => a.id === targetId);
            if (matched) {
              void handleStart(matched);
            }
          }
        }
      })
      .catch((err) => {
        setAssessments([]);
        setNoticeType("warning");
        setActionNotice(getApiErrorMessage(err, copy.loadFailed));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadAssessments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  useEffect(() => {
    if (!activeAttempt || remainingSeconds === null) return;
    if (remainingSeconds <= 0) {
      setNoticeType("warning");
      setActionNotice(copy.timeExpired);
      void handleSubmit();
      return;
    }
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeAttempt, remainingSeconds]);

  const handleStart = async (assessment: AssessmentRow) => {
    try {
      const [detailRes, startRes] = await Promise.all([
        assessmentService.getAssessment(assessment.id),
        assessmentService.startAssessment(assessment.id),
      ]);
      const attemptId = startRes?.data?.id;
      const questions = detailRes?.data?.questions ?? startRes?.data?.questions_snapshot ?? [];
      setAnswers({});
      setRemainingSeconds(
        assessment.time_limit_minutes > 0 ? assessment.time_limit_minutes * 60 : null
      );
      setActiveAttempt({ attemptId, assessment, questions });
    } catch (err) {
      setNoticeType("warning");
      setActionNotice(getApiErrorMessage(err, copy.loadFailed));
    }
  };

  const handleSubmit = async () => {
    if (!activeAttempt) return;
    if (activeAttempt.questions.length === 0) {
      setActiveAttempt(null);
      return;
    }
    try {
      const payload = activeAttempt.questions.map((q) => ({
        question_id: q.id,
        selected_option_id: answers[q.id]?.optionId ?? null,
        essay_answer_text: answers[q.id]?.essay ?? null,
      }));
      const res = await assessmentService.submitAssessment(activeAttempt.attemptId, payload);
      const status = res?.data?.status;
      if (status === "pending_manual_grading") {
        setNoticeType("success");
        setActionNotice(copy.submittedPending);
      } else {
        const score = Number(res?.data?.score ?? 0);
        const passed = score >= Number(activeAttempt.assessment.passing_grade);
        setNoticeType(passed ? "success" : "warning");
        setActionNotice(copy.submittedResult(score, passed));
      }
      setActiveAttempt(null);
      loadAssessments();
    } catch (err) {
      setNoticeType("warning");
      setActionNotice(getApiErrorMessage(err, copy.submitFailed));
    }
  };

  return (
    <EmployeeShell
      activePage="assessments"
      locale={locale}
      onLocaleChange={(nextLocale) => {
        setLocale(nextLocale);
        setActionNotice("");
      }}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      {loading ? (
        <p className="mt-6 text-sm text-text-secondary">{copy.loading}</p>
      ) : assessments.length === 0 ? (
        <div className="mt-6">
          <EmptyState message={copy.empty} />
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[800px] table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[14%]" />
              <col className="w-[32%]" />
              <col className="w-[13%]" />
              <col className="w-[14%]" />
              <col className="w-[15%]" />
              <col className="w-[12%]" />
            </colgroup>
            <thead>
              <tr className="h-11 border-b border-border-default bg-[#F3F4F6] text-sm text-text-secondary">
                <th className="px-4 font-normal">{copy.code}</th>
                <th className="px-4 font-normal">{copy.title}</th>
                <th className="px-4 font-normal">{copy.duration}</th>
                <th className="px-4 font-normal">{copy.attempts}</th>
                <th className="px-4 font-normal">{copy.passingScore}</th>
                <th className="px-4 font-normal">{copy.action}</th>
              </tr>
            </thead>
            <tbody>
              {assessments.map((assessment) => {
                const title = locale === "en" ? assessment.title_en || assessment.title_id : assessment.title_id;
                const summary = attemptSummaries[assessment.id];
                const used = summary?.count ?? 0;
                const exhausted = assessment.max_attempts > 0 && used >= assessment.max_attempts;
                return (
                  <tr className="h-[60px] border-b border-border-default text-sm text-text-primary" key={assessment.id}>
                    <td className="px-4 text-text-secondary">{assessment.code}</td>
                    <th className="px-4 text-left font-normal">
                      <div>{title}</div>
                      {summary?.pendingGrading ? (
                        <div className="mt-0.5 text-xs font-medium text-[#B45309]">
                          {copy.pendingGradingBadge}
                        </div>
                      ) : summary?.latestScore !== null && summary?.latestScore !== undefined ? (
                        <div className="mt-0.5 text-xs text-text-secondary">
                          {copy.latestScore}: {summary.latestScore} ·{" "}
                          <span className={summary.passed ? "text-[#15803D]" : "text-[#B91C1C]"}>
                            {summary.passed ? copy.passedBadge : copy.failedBadge}
                          </span>
                        </div>
                      ) : null}
                    </th>
                    <td className="px-4">{copy.minutes(assessment.time_limit_minutes)}</td>
                    <td className="px-4">{copy.attemptsUsed(used, assessment.max_attempts)}</td>
                    <td className="px-4">{assessment.passing_grade}/100</td>
                    <td className="px-4">
                      {exhausted ? (
                        <span className="text-xs text-text-secondary">{copy.attemptsExhausted}</span>
                      ) : (
                        <button
                          className="text-sm text-action-link hover:underline"
                          onClick={() => handleStart(assessment)}
                          type="button"
                        >
                          {copy.start}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeAttempt && (
        <ModalForm
          title={copy.modalTitle(
            locale === "en"
              ? activeAttempt.assessment.title_en || activeAttempt.assessment.title_id
              : activeAttempt.assessment.title_id
          )}
          isOpen={!!activeAttempt}
          onClose={() => {
            setActiveAttempt(null);
            setRemainingSeconds(null);
          }}
          onSubmit={handleSubmit}
        >
          {remainingSeconds !== null && (
            <div className="mb-3 rounded-sm bg-[#FEF3C7] px-3 py-1.5 text-xs font-semibold text-[#B45309]">
              {copy.timeLeft(remainingSeconds)}
            </div>
          )}
          {activeAttempt.questions.length === 0 ? (
            <p className="text-sm text-text-secondary">{copy.noQuestions}</p>
          ) : (
            <div className="max-h-[60vh] space-y-5 overflow-y-auto pr-1">
              {activeAttempt.questions.map((q, idx) => (
                <div key={q.id} className="border-b border-border-default pb-4">
                  <p className="text-sm font-semibold text-text-primary">
                    {idx + 1}. {locale === "en" ? q.prompt_en || q.prompt_id : q.prompt_id}
                  </p>
                  {q.question_type === "essay" ? (
                    <textarea
                      rows={3}
                      placeholder={copy.essayPlaceholder}
                      value={answers[q.id]?.essay || ""}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [q.id]: { essay: e.target.value },
                        }))
                      }
                      className="mt-2 w-full rounded-sm border border-border-default p-2.5 text-sm outline-none focus:border-brand-navy"
                    />
                  ) : (
                    <div className="mt-2 space-y-2">
                      {(q.options ?? []).map((opt) => (
                        <label key={opt.id} className="flex items-center gap-2 text-sm text-text-secondary">
                          <input
                            type="radio"
                            name={`q-${q.id}`}
                            checked={answers[q.id]?.optionId === opt.id}
                            onChange={() =>
                              setAnswers((prev) => ({
                                ...prev,
                                [q.id]: { optionId: opt.id },
                              }))
                            }
                          />
                          {locale === "en" ? opt.option_text_en || opt.option_text_id : opt.option_text_id}
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </ModalForm>
      )}

      {actionNotice && <Toast message={actionNotice} type={noticeType} onClose={() => setActionNotice("")} />}
    </EmployeeShell>
  );
}
