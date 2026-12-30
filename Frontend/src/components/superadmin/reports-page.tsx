"use client";

import { useEffect, useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { sopService } from "@/lib/sopService";
import { assessmentService } from "@/lib/assessmentService";
import { competencyService } from "@/lib/competencyService";
import { learningPathService } from "@/lib/learningPathService";
import { reportService } from "@/lib/reportService";
import { getApiErrorMessage, triggerBlobDownload } from "@/lib/api";

const translations = {
  id: {
    pageTitle: "Laporan",
    subtitle: "Ringkasan kepatuhan SOP, hasil asesmen, dan kesiapan kompetensi dengan ekspor CSV/XLSX.",
    tabs: { completion: "Penyelesaian Wajib", sop: "Kepatuhan SOP", assessment: "Asesmen Lulus", competency: "Kompetensi Terpenuhi" },
    mandCols: { employee: "Karyawan", learning: "Pembelajaran", status: "Status", due: "Tenggat", completed: "Selesai" },
    sopCols: { employee: "Karyawan", sop: "SOP", status: "Status", due: "Tenggat" },
    assessCols: { employee: "Karyawan", assessment: "Asesmen", score: "Skor", result: "Hasil", date: "Tanggal" },
    compCols: { employee: "Karyawan", required: "Wajib", met: "Terpenuhi", gap: "Gap", readiness: "Kesiapan" },
    mandStatus: { assigned: "Ditugaskan", in_progress: "Sedang berjalan", completed: "Selesai", overdue: "Terlambat" },
    exportCsv: "Ekspor CSV",
    exportXlsx: "Ekspor XLSX",
    empty: "Belum ada data laporan.",
    loading: "Memuat laporan...",
    exportFailed: "Gagal mengekspor laporan.",
    exportOk: "Laporan berhasil diunduh.",
  },
  en: {
    pageTitle: "Reports",
    subtitle: "SOP compliance, assessment outcomes, and competency readiness with CSV/XLSX export.",
    tabs: { completion: "Mandatory Completion", sop: "SOP Compliance", assessment: "Assessment Passed", competency: "Competencies Met" },
    mandCols: { employee: "Employee", learning: "Learning", status: "Status", due: "Due", completed: "Completed" },
    sopCols: { employee: "Employee", sop: "SOP", status: "Status", due: "Due" },
    assessCols: { employee: "Employee", assessment: "Assessment", score: "Score", result: "Result", date: "Date" },
    compCols: { employee: "Employee", required: "Required", met: "Met", gap: "Gap", readiness: "Readiness" },
    mandStatus: { assigned: "Assigned", in_progress: "In progress", completed: "Completed", overdue: "Overdue" },
    exportCsv: "Export CSV",
    exportXlsx: "Export XLSX",
    empty: "No report data available.",
    loading: "Loading report...",
    exportFailed: "Failed to export report.",
    exportOk: "Report downloaded successfully.",
  },
} as const;

export default function SuperadminReportsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [activeTab, setActiveTab] = useState<"completion" | "sop" | "assessment" | "competency">("completion");
  const [selectedReport, setSelectedReport] = useState("overdue-mandatory-learning");
  const [sopRows, setSopRows] = useState<Array<{ id: string; name: string; code: string; status: string; due: string | null }>>([]);
  const [assessRows, setAssessRows] = useState<Array<{ id: string; name: string; assessment: string; score: number; result: string; date: string }>>([]);
  const [compRows, setCompRows] = useState<Array<{ employee_id: string; full_name: string; total_required: number; met_or_exceeded: number; gap: number; readiness_percent: number }>>([]);
  const [mandRows, setMandRows] = useState<Array<{
    id: string;
    employee_id: string;
    employee?: { id: string; full_name: string } | null;
    learning_path_id?: string | null;
    learning_path?: { id: string; title_id?: string; title_en?: string } | null;
    learningPath?: { id: string; title_id?: string; title_en?: string } | null;
    status: string;
    due_at?: string | null;
    completed_at?: string | null;
  }>>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");

  useEffect(() => {
    setLoading(true);
    Promise.all([
      sopService.getComplianceList({ per_page: 50 }).catch(() => ({ data: [] })),
      assessmentService.getResults({ per_page: 50 }).catch(() => ({ data: [] })),
      competencyService.getGapSummary().catch(() => ({ data: { employees: [] } })),
      learningPathService.getLearningAssignments({ is_mandatory: true, per_page: 100 }).catch(() => ({ data: [] })),
    ])
      .then(([sRes, aRes, cRes, mRes]) => {
        setSopRows(sRes?.data ?? []);
        setAssessRows(aRes?.data ?? []);
        setCompRows(cRes?.data?.employees ?? []);
        setMandRows(mRes?.data ?? []);
      })
      .finally(() => setLoading(false));
  }, [locale]);

  const handleExport = async (format: "csv" | "xlsx") => {
    const reportKey = selectedReport;
    try {
      const blob = await reportService.exportReport(reportKey, { format });
      triggerBlobDownload(blob, `${reportKey}.${format}`);
      setNoticeType("success");
      setNotice(copy.exportOk);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.exportFailed));
    }
  };

  return (
    <SuperadminShell activePage="reports" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-text-secondary">{copy.subtitle}</p>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedReport}
              onChange={(e) => setSelectedReport(e.target.value)}
              aria-label="Report type"
              className="h-9 rounded-sm border border-border-default bg-white px-3 text-xs text-text-primary"
            >
              <option value="company-learning-overview">Company Learning Overview</option>
              <option value="employee-learning-history">Employee Learning History</option>
              <option value="department-learning-completion">Department Learning Completion</option>
              <option value="sop-acknowledgement">SOP Acknowledgement</option>
              <option value="assessment-results">Assessment Results</option>
              <option value="practical-evaluation-results">Practical Evaluation Results</option>
              <option value="competency-gap-analysis">Competency Gap Analysis</option>
              <option value="certificate-validity">Certificate Validity</option>
              <option value="overdue-mandatory-learning">Overdue Mandatory Learning</option>
              <option value="hris-sync-status">HRIS Sync Status</option>
            </select>
            <button
              type="button"
              onClick={() => handleExport("csv")}
              className="rounded-sm border border-border-default bg-white px-3.5 py-2 text-xs font-medium text-text-primary hover:bg-surface-selected"
            >
              {copy.exportCsv}
            </button>
            <button
              type="button"
              onClick={() => handleExport("xlsx")}
              className="rounded-sm bg-brand-navy px-3.5 py-2 text-xs font-medium text-white hover:bg-brand-sidebar"
            >
              {copy.exportXlsx}
            </button>
          </div>
        </div>

        <div className="border-b border-border-default">
          <nav className="flex gap-8">
            {(["completion", "sop", "assessment", "competency"] as const).map((tab) => (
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

        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : activeTab === "completion" ? (
          mandRows.length === 0 ? (
            <EmptyState message={copy.empty} />
          ) : (
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                  <tr>
                    <th className="p-3">{copy.mandCols.employee}</th>
                    <th className="p-3">{copy.mandCols.learning}</th>
                    <th className="p-3">{copy.mandCols.status}</th>
                    <th className="p-3">{copy.mandCols.due}</th>
                    <th className="p-3">{copy.mandCols.completed}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {mandRows.map((r) => (
                    <tr key={r.id}>
                      <td className="p-3 font-medium">{r.employee?.full_name || "—"}</td>
                      <td className="p-3">
                        {locale === "en"
                          ? (r.learning_path ?? r.learningPath)?.title_en || (r.learning_path ?? r.learningPath)?.title_id || "—"
                          : (r.learning_path ?? r.learningPath)?.title_id || (r.learning_path ?? r.learningPath)?.title_en || "—"}
                      </td>
                      <td className="p-3">
                        <span
                          className={`rounded-sm px-2 py-0.5 text-xs ${
                            r.status === "completed"
                              ? "bg-emerald-50 text-emerald-700"
                              : r.status === "overdue"
                                ? "bg-red-50 text-red-700"
                                : r.status === "in_progress"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-[#F3F4F6] text-text-secondary"
                          }`}
                        >
                          {copy.mandStatus[r.status as keyof typeof copy.mandStatus] ?? r.status}
                        </span>
                      </td>
                      <td className="p-3 text-text-secondary">{r.due_at || "—"}</td>
                      <td className="p-3 text-text-secondary">{r.completed_at ? r.completed_at.slice(0, 10) : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : activeTab === "sop" ? (
          sopRows.length === 0 ? (
            <EmptyState message={copy.empty} />
          ) : (
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[650px] border-collapse text-left text-sm">
                <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                  <tr>
                    <th className="p-3">{copy.sopCols.employee}</th>
                    <th className="p-3">{copy.sopCols.sop}</th>
                    <th className="p-3">{copy.sopCols.status}</th>
                    <th className="p-3">{copy.sopCols.due}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {sopRows.map((r) => (
                    <tr key={r.id}>
                      <td className="p-3 font-medium">{r.name}</td>
                      <td className="p-3">{r.code}</td>
                      <td className="p-3">{r.status}</td>
                      <td className="p-3 text-text-secondary">{r.due || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : activeTab === "assessment" ? (
          assessRows.length === 0 ? (
            <EmptyState message={copy.empty} />
          ) : (
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[650px] border-collapse text-left text-sm">
                <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                  <tr>
                    <th className="p-3">{copy.assessCols.employee}</th>
                    <th className="p-3">{copy.assessCols.assessment}</th>
                    <th className="p-3">{copy.assessCols.score}</th>
                    <th className="p-3">{copy.assessCols.result}</th>
                    <th className="p-3">{copy.assessCols.date}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {assessRows.map((r) => (
                    <tr key={r.id}>
                      <td className="p-3 font-medium">{r.name}</td>
                      <td className="p-3">{r.assessment}</td>
                      <td className="p-3">{r.score}</td>
                      <td className="p-3">{r.result}</td>
                      <td className="p-3 text-text-secondary">{r.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : compRows.length === 0 ? (
          <EmptyState message={copy.empty} />
        ) : (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[650px] border-collapse text-left text-sm">
              <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                <tr>
                  <th className="p-3">{copy.compCols.employee}</th>
                  <th className="p-3">{copy.compCols.required}</th>
                  <th className="p-3">{copy.compCols.met}</th>
                  <th className="p-3">{copy.compCols.gap}</th>
                  <th className="p-3">{copy.compCols.readiness}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {compRows.map((r) => (
                  <tr key={r.employee_id}>
                    <td className="p-3 font-medium">{r.full_name}</td>
                    <td className="p-3">{r.total_required}</td>
                    <td className="p-3">{r.met_or_exceeded}</td>
                    <td className="p-3">{r.gap}</td>
                    <td className="p-3 font-semibold">{r.readiness_percent}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
