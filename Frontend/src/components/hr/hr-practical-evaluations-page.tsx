"use client";

import { useEffect, useState } from "react";
import { HrShell } from "./hr-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { evaluationService } from "@/lib/evaluationService";
import { getApiErrorMessage } from "@/lib/api";

interface EvalRow {
  id: string;
  overall_result: string;
  submitted_at?: string | null;
  employee?: { full_name?: string } | null;
  evaluator?: { full_name?: string } | null;
  rubric?: { title_id?: string; title_en?: string; title?: string } | null;
  is_published_to_employee?: boolean;
}

const translations = {
  id: {
    pageTitle: "Hasil Evaluasi Praktik",
    subtitle: "Daftar evaluasi praktik lapangan yang dikirim oleh Manager.",
    emp: "Karyawan",
    evaluator: "Evaluator",
    rubric: "Rubrik",
    result: "Status",
    date: "Tanggal",
    action: "Aksi",
    publish: "Terbitkan",
    publishedBadge: "Diterbitkan",
    results: { pass: "Lulus", competent: "Kompeten", fail: "Belum Kompeten", needs_improvement: "Perlu Perbaikan", pending: "Menunggu" } as Record<string, string>,
    empty: "Belum ada evaluasi praktik.",
    loading: "Memuat evaluasi praktik...",
    published: "Evaluasi berhasil diterbitkan ke karyawan.",
    failed: "Gagal memproses evaluasi praktik.",
  },
  en: {
    pageTitle: "Practical Evaluations",
    subtitle: "Practical evaluations submitted by managers.",
    emp: "Employee",
    evaluator: "Evaluator",
    rubric: "Rubric",
    result: "Status",
    date: "Date",
    action: "Action",
    publish: "Publish",
    publishedBadge: "Published",
    results: { pass: "Pass", competent: "Competent", fail: "Not Competent", needs_improvement: "Needs Improvement", pending: "Pending" } as Record<string, string>,
    empty: "No practical evaluations yet.",
    loading: "Loading evaluations...",
    published: "Evaluation published to employee.",
    failed: "Failed to process practical evaluations.",
  },
} as const;

export default function HrPracticalEvaluationsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [rows, setRows] = useState<EvalRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");
  const [reEvalTarget, setReEvalTarget] = useState<string | null>(null);
  const [reEvalDate, setReEvalDate] = useState("");

  const loadData = () => {
    setLoading(true);
    evaluationService
      .getPracticalEvaluations({ per_page: 50 })
      .then((res) => setRows(res?.data ?? []))
      .catch((err) => {
        setNoticeType("warning");
        setNotice(getApiErrorMessage(err, copy.failed));
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const handlePublish = async (id: string) => {
    try {
      await evaluationService.publishPracticalEvaluation(id);
      setNoticeType("success");
      setNotice(copy.published);
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  const handleScheduleReEval = async (id: string) => {
    if (!reEvalDate) return;
    try {
      await evaluationService.scheduleReEvaluation(id, {
        re_evaluation_scheduled_at: reEvalDate,
      });
      setReEvalTarget(null);
      setReEvalDate("");
      setNoticeType("success");
      setNotice(locale === "id" ? "Evaluasi ulang berhasil dijadwalkan." : "Re-evaluation scheduled.");
      loadData();
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.failed));
    }
  };

  return (
    <HrShell activePage="evaluations" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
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
                  <th className="p-3">{copy.emp}</th>
                  <th className="p-3">{copy.evaluator}</th>
                  <th className="p-3">{copy.rubric}</th>
                  <th className="p-3">{copy.result}</th>
                  <th className="p-3">{copy.date}</th>
                  <th className="p-3">{copy.action}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="p-3 font-medium">{r.employee?.full_name || "—"}</td>
                    <td className="p-3 text-text-secondary">{r.evaluator?.full_name || "—"}</td>
                    <td className="p-3">
                      {locale === "en"
                        ? r.rubric?.title_en || r.rubric?.title_id || r.rubric?.title || "—"
                        : r.rubric?.title_id || r.rubric?.title || "—"}
                    </td>
                    <td className="p-3">{copy.results[r.overall_result] ?? r.overall_result}</td>
                    <td className="p-3 text-text-secondary">{r.submitted_at ? new Date(r.submitted_at).toLocaleDateString() : "—"}</td>
                    <td className="p-3 space-x-3">
                      {!r.is_published_to_employee ? (
                        <button type="button" onClick={() => handlePublish(r.id)} className="text-action-link hover:underline">
                          {copy.publish}
                        </button>
                      ) : (
                        <span className="text-xs text-emerald-700">{copy.publishedBadge}</span>
                      )}
                      <button
                        type="button"
                        onClick={() => setReEvalTarget(r.id)}
                        className="text-xs text-text-secondary hover:underline"
                      >
                        {locale === "id" ? "Jadwal Ulang" : "Re-evaluate"}
                      </button>
                      {reEvalTarget === r.id && (
                        <div className="mt-2 flex items-center gap-2">
                          <input
                            type="date"
                            value={reEvalDate}
                            onChange={(e) => setReEvalDate(e.target.value)}
                            className="h-8 rounded-sm border border-border-default px-2 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleScheduleReEval(r.id)}
                            className="h-8 rounded-sm bg-brand-navy px-2.5 text-xs text-white"
                          >
                            OK
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </HrShell>
  );
}
