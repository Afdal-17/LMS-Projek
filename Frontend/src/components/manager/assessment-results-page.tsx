"use client";

import { useEffect, useState } from "react";
import { ManagerShell } from "./manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { ModalForm } from "@/components/ui/modal-form";
import { Toast } from "@/components/ui/toast";
import { assessmentService } from "@/lib/assessmentService";
import { getApiErrorMessage } from "@/lib/api";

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

const translations = {
  id: {
    pageTitle: "Hasil Asesmen Tim",
    subtitle: "Ringkasan hasil percobaan asesmen anggota tim Anda.",
    name: "Karyawan",
    assessment: "Asesmen",
    attempt: "Percobaan",
    score: "Skor",
    result: "Hasil",
    date: "Tanggal",
    action: "Aksi",
    gradeEssay: "Nilai Essay",
    pendingGrading: "Menunggu Penilaian",
    gradeSaved: "Nilai essay berhasil disimpan.",
    empty: "Belum ada hasil asesmen tim.",
    loading: "Memuat hasil asesmen...",
    loadFailed: "Gagal memuat hasil asesmen tim.",
  },
  en: {
    pageTitle: "Team Assessment Results",
    subtitle: "Summary of your team's assessment attempts.",
    name: "Employee",
    assessment: "Assessment",
    attempt: "Attempt",
    score: "Score",
    result: "Result",
    date: "Date",
    action: "Action",
    gradeEssay: "Grade Essay",
    pendingGrading: "Pending Grading",
    gradeSaved: "Essay grades saved.",
    empty: "No team assessment results yet.",
    loading: "Loading results...",
    loadFailed: "Failed to load team assessment results.",
  },
} as const;

export default function ManagerAssessmentResultsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [rows, setRows] = useState<ResultRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("warning");
  const [gradingRow, setGradingRow] = useState<ResultRow | null>(null);
  const [essayScores, setEssayScores] = useState<Record<string, number>>({});

  const loadData = () => {
    setLoading(true);
    assessmentService
      .getResults({ per_page: 50 })
      .then((res) => setRows(res?.data ?? []))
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
      setNotice(copy.gradeSaved);
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.loadFailed));
    }
  };

  return (
    <ManagerShell activePage="assessments" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>
        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : rows.length === 0 ? (
          <EmptyState message={copy.empty} />
        ) : (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[780px] border-collapse text-left text-sm">
              <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                <tr>
                  <th className="p-3">{copy.name}</th>
                  <th className="p-3">{copy.assessment}</th>
                  <th className="p-3">{copy.attempt}</th>
                  <th className="p-3">{copy.score}</th>
                  <th className="p-3">{copy.result}</th>
                  <th className="p-3">{copy.date}</th>
                  <th className="p-3">{copy.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {rows.map((r) => (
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
                        {r.status === "pending_manual_grading" ? copy.pendingGrading : r.result}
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
                          {copy.gradeEssay}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {gradingRow && (
          <ModalForm
            title={`${copy.gradeEssay}: ${gradingRow.name}`}
            isOpen={!!gradingRow}
            onClose={() => setGradingRow(null)}
            onSubmit={handleSaveGrades}
          >
            <div className="space-y-4">
              {(gradingRow.essay_answers ?? []).map((ea) => (
                <div key={ea.question_id} className="space-y-2 rounded-sm border border-border-default p-3 text-sm">
                  <p className="font-semibold text-text-primary">{ea.prompt}</p>
                  <p className="rounded-sm bg-[#F9FAFB] p-2 text-xs text-text-secondary">
                    {ea.essay_answer_text || "—"}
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

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </ManagerShell>
  );
}
