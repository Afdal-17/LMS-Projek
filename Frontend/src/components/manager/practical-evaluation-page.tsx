"use client";

import { useEffect, useState } from "react";
import { ManagerShell } from "./manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { evaluationService } from "@/lib/evaluationService";
import { authService } from "@/lib/authService";
import { getApiErrorMessage } from "@/lib/api";
import { useSubmitLock } from "@/lib/useSubmitLock";

interface RubricCriterion {
  key?: string;
  code?: string;
  label_id?: string;
  label_en?: string;
  label?: string;
  max_score?: number;
}

interface RubricRow {
  id: string;
  code?: string;
  title?: string;
  title_id?: string;
  title_en?: string;
  criteria_definitions?: RubricCriterion[] | string | null;
}

function parseCriteria(raw: RubricRow["criteria_definitions"]): RubricCriterion[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

const translations = {
  id: {
    pageTitle: "Evaluasi Praktik",
    subtitle: "Catat hasil observasi dan rekomendasi evaluasi praktik anggota tim.",
    rubric: "Rubrik Evaluasi",
    criteriaHeading: "Penilaian per Kriteria",
    scoreLabel: "Skor",
    observationLabel: "Catatan Observasi",
    notes: "Catatan Evaluator",
    recommendation: "Rekomendasi Perbaikan",
    evidence: "Referensi / Kunci Lampiran Bukti",
    reEvalDate: "Jadwal Evaluasi Ulang",
    scheduleReEval: "Jadwalkan Evaluasi Ulang",
    createCorrection: "Buat Koreksi Evaluasi",
    saveDraft: "Simpan Draf",
    submit: "Kirim Evaluasi",
    saved: "Evaluasi berhasil disimpan sebagai draf.",
    submitted: "Evaluasi berhasil dikirim.",
    reEvalScheduled: "Evaluasi ulang berhasil dijadwalkan.",
    correctionCreated: "Record koreksi evaluasi berhasil dibuat.",
    failed: "Gagal memproses evaluasi praktik.",
    loading: "Memuat data evaluasi...",
    noRubrics: "Belum ada rubrik evaluasi yang tersedia di server.",
  },
  en: {
    pageTitle: "Practical Evaluation",
    subtitle: "Record observation notes and recommendations for team member evaluation.",
    rubric: "Evaluation Rubric",
    criteriaHeading: "Per-Criterion Scoring",
    scoreLabel: "Score",
    observationLabel: "Observation Notes",
    notes: "Evaluator Notes",
    recommendation: "Improvement Recommendations",
    evidence: "Evidence Attachment Key / URL",
    reEvalDate: "Re-evaluation Schedule",
    scheduleReEval: "Schedule Re-evaluation",
    createCorrection: "Create Correction Record",
    saveDraft: "Save Draft",
    submit: "Submit Evaluation",
    saved: "Evaluation draft saved successfully.",
    submitted: "Evaluation submitted successfully.",
    reEvalScheduled: "Re-evaluation scheduled successfully.",
    correctionCreated: "Correction record created successfully.",
    failed: "Failed to process practical evaluation.",
    loading: "Loading evaluation data...",
    noRubrics: "No evaluation rubrics available on the server yet.",
  },
} as const;

export default function PracticalEvaluationPage({ memberId }: { memberId: string }) {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [rubrics, setRubrics] = useState<RubricRow[]>([]);
  const [rubricId, setRubricId] = useState("");
  const [criteriaScores, setCriteriaScores] = useState<Record<string, { score: string; observation_notes: string }>>({});
  const [notes, setNotes] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [evidenceKey, setEvidenceKey] = useState("");
  const [reEvalDate, setReEvalDate] = useState("");
  const [evaluatorId, setEvaluatorId] = useState("");
  const [existingId, setExistingId] = useState<string | null>(null);
  const [existingStatus, setExistingStatus] = useState<string>("draft");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");
  const { locked, run } = useSubmitLock();

  useEffect(() => {
    setLoading(true);
    Promise.all([
      evaluationService.getRubrics().catch(() => ({ data: [] })),
      authService.getCurrentUser().catch(() => null),
      evaluationService.getPracticalEvaluations({ employee_id: memberId, per_page: 1 }).catch(() => ({ data: [] })),
    ])
      .then(([rubRes, me, evalRes]) => {
        const list = rubRes?.data ?? [];
        setRubrics(list);
        if (list[0]) setRubricId(list[0].id);
        if (me?.employee?.id) setEvaluatorId(me.employee.id);
        const existing = evalRes?.data?.[0];
        if (existing?.id) {
          setExistingId(existing.id);
          setExistingStatus(existing.overall_result || "draft");
          setRubricId(existing.rubric_id || list[0]?.id || "");
          setNotes(existing.evaluator_notes || "");
          setRecommendation(existing.improvement_recommendations || "");
          setEvidenceKey(existing.evidence_storage_key || "");
          setReEvalDate(existing.re_evaluation_scheduled_at ? existing.re_evaluation_scheduled_at.slice(0, 10) : "");
        }
      })
      .finally(() => setLoading(false));
  }, [memberId]);

  const selectedRubric = rubrics.find((r) => r.id === rubricId) ?? null;
  const activeCriteria = parseCriteria(selectedRubric?.criteria_definitions);

  const handleSave = async (submitNow: boolean) => {
    try {
      const itemsPayload = activeCriteria.map((c, idx) => {
        const code = c.key || c.code || `CRIT_${idx + 1}`;
        const label =
          locale === "en"
            ? c.label_en || c.label_id || c.label || code
            : c.label_id || c.label_en || c.label || code;
        const entry = criteriaScores[code];
        return {
          criterion_code: code,
          criterion_label: label,
          score: Number(entry?.score ?? 0),
          observation_notes: entry?.observation_notes || null,
        };
      });

      let id = existingId;
      if (id && existingStatus === "draft") {
        await evaluationService.updatePracticalEvaluation(id, {
          evaluator_notes: notes,
          improvement_recommendations: recommendation,
          evidence_storage_key: evidenceKey || null,
          overall_result: submitNow ? "submitted" : "draft",
          ...(itemsPayload.length > 0 ? { items: itemsPayload } : {}),
        });
      } else {
        const res = await evaluationService.createPracticalEvaluation({
          employee_id: memberId,
          evaluator_employee_id: evaluatorId || memberId,
          rubric_id: rubricId,
          overall_result: submitNow ? "submitted" : "draft",
          evaluator_notes: notes,
          improvement_recommendations: recommendation,
          evidence_storage_key: evidenceKey || null,
          correction_of_id: id && existingStatus !== "draft" ? id : null,
          ...(itemsPayload.length > 0 ? { items: itemsPayload } : {}),
        });
        const newId = res?.data?.id ?? null;
        if (newId) {
          setExistingId(newId);
          setExistingStatus(submitNow ? "submitted" : "draft");
          id = newId;
        }
      }
      if (submitNow && id) {
        await evaluationService.submitPracticalEvaluation(id).catch(() => {});
        setExistingStatus("submitted");
      }
      setNoticeType("success");
      setNotice(submitNow ? copy.submitted : copy.saved);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const handleScheduleReEval = async () => {
    if (!existingId || !reEvalDate) return;
    try {
      await evaluationService.scheduleReEvaluation(existingId, {
        re_evaluation_scheduled_at: reEvalDate,
      });
      setExistingStatus("re_evaluation_scheduled");
      setNoticeType("success");
      setNotice(copy.reEvalScheduled);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  return (
    <ManagerShell activePage="evaluations" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="max-w-2xl space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>
        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : rubrics.length === 0 ? (
          <EmptyState message={copy.noRubrics} />
        ) : (
          <div className="space-y-4 rounded-sm border border-border-default p-6">
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.rubric}</label>
              <select
                value={rubricId}
                onChange={(e) => {
                  setRubricId(e.target.value);
                  setCriteriaScores({});
                }}
                className="h-10 w-full rounded-sm border border-border-default bg-white px-3 text-sm"
              >
                {rubrics.map((r) => (
                  <option key={r.id} value={r.id}>
                    {locale === "en"
                      ? r.title_en || r.title_id || r.title || r.code || r.id
                      : r.title_id || r.title_en || r.title || r.code || r.id}
                  </option>
                ))}
              </select>
            </div>
            {activeCriteria.length > 0 && (
              <div className="space-y-3 rounded-sm border border-border-default bg-[#F9FAFB] p-4">
                <h2 className="text-xs font-semibold text-text-secondary">{copy.criteriaHeading}</h2>
                {activeCriteria.map((c, idx) => {
                  const code = c.key || c.code || `CRIT_${idx + 1}`;
                  const label =
                    locale === "en"
                      ? c.label_en || c.label_id || c.label || code
                      : c.label_id || c.label_en || c.label || code;
                  const maxScore = c.max_score ?? 100;
                  const entry = criteriaScores[code] ?? { score: "", observation_notes: "" };
                  return (
                    <div key={code} className="grid gap-2 border-t border-border-default pt-3 first:border-t-0 first:pt-0 sm:grid-cols-[minmax(0,1fr)_110px]">
                      <div>
                        <p className="text-sm font-medium text-text-primary">{label}</p>
                        <input
                          type="text"
                          value={entry.observation_notes}
                          onChange={(e) =>
                            setCriteriaScores((prev) => ({
                              ...prev,
                              [code]: { ...entry, observation_notes: e.target.value },
                            }))
                          }
                          placeholder={copy.observationLabel}
                          className="mt-1 h-9 w-full rounded-sm border border-border-default bg-white px-2.5 text-xs"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs text-text-secondary">
                          {copy.scoreLabel} (0–{maxScore})
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={maxScore}
                          value={entry.score}
                          onChange={(e) =>
                            setCriteriaScores((prev) => ({
                              ...prev,
                              [code]: { ...entry, score: e.target.value },
                            }))
                          }
                          className="h-9 w-full rounded-sm border border-border-default bg-white px-2.5 text-sm"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.notes}</label>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full rounded-sm border border-border-default p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.recommendation}</label>
              <textarea
                rows={3}
                value={recommendation}
                onChange={(e) => setRecommendation(e.target.value)}
                className="w-full rounded-sm border border-border-default p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.evidence}</label>
              <input
                type="text"
                value={evidenceKey}
                onChange={(e) => setEvidenceKey(e.target.value)}
                placeholder="evaluations/evidence-001.pdf"
                className="h-10 w-full rounded-sm border border-border-default px-3 text-sm"
              />
            </div>
            {existingId && (
              <div className="flex flex-wrap items-end gap-3 border-t border-border-default pt-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-text-secondary">{copy.reEvalDate}</label>
                  <input
                    type="date"
                    value={reEvalDate}
                    onChange={(e) => setReEvalDate(e.target.value)}
                    className="h-10 rounded-sm border border-border-default px-3 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void run(() => handleScheduleReEval())}
                  disabled={!reEvalDate || locked}
                  className="h-10 rounded-sm border border-border-default bg-white px-4 text-sm font-medium hover:bg-surface-selected disabled:opacity-50"
                >
                  {copy.scheduleReEval}
                </button>
              </div>
            )}
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void run(() => handleSave(false))}
                disabled={locked}
                className="rounded-sm border border-border-default bg-white px-4 py-2 text-sm font-medium hover:bg-surface-selected disabled:opacity-50"
              >
                {existingId && existingStatus !== "draft" ? copy.createCorrection : copy.saveDraft}
              </button>
              <button
                type="button"
                onClick={() => void run(() => handleSave(true))}
                disabled={locked}
                className="rounded-sm bg-brand-navy px-4 py-2 text-sm font-medium text-white hover:bg-brand-sidebar disabled:cursor-wait disabled:opacity-60"
              >
                {copy.submit}
              </button>
            </div>
          </div>
        )}
        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </ManagerShell>
  );
}
