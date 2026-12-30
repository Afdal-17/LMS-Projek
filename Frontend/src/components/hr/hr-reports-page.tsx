"use client";

import { useEffect, useState } from "react";
import { HrShell } from "./hr-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { reportService } from "@/lib/reportService";
import { sopService } from "@/lib/sopService";
import { assessmentService } from "@/lib/assessmentService";
import { competencyService } from "@/lib/competencyService";
import { getApiErrorMessage, triggerBlobDownload } from "@/lib/api";

const translations = {
  id: {
    pageTitle: "Laporan HR",
    subtitle: "Ringkasan kepatuhan SOP, asesmen, dan kompetensi dengan ekspor CSV/XLSX.",
    exportCsv: "Ekspor CSV",
    exportXlsx: "Ekspor XLSX",
    sopHeading: "Kepatuhan SOP",
    assessHeading: "Asesmen",
    compHeading: "Gap Kompetensi",
    empty: "Belum ada data laporan.",
    loading: "Memuat laporan HR...",
    exportOk: "Laporan berhasil diunduh.",
    exportFail: "Gagal mengekspor laporan.",
  },
  en: {
    pageTitle: "HR Reports",
    subtitle: "SOP compliance, assessment, and competency reports with CSV/XLSX export.",
    exportCsv: "Export CSV",
    exportXlsx: "Export XLSX",
    sopHeading: "SOP Compliance",
    assessHeading: "Assessments",
    compHeading: "Competency Gap",
    empty: "No report data yet.",
    loading: "Loading HR reports...",
    exportOk: "Report downloaded successfully.",
    exportFail: "Failed to export report.",
  },
} as const;

export default function HrReportsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [selectedReport, setSelectedReport] = useState("sop-acknowledgement");
  const [sopRows, setSopRows] = useState<Array<{ id: string; name: string; code: string; status: string }>>([]);
  const [assessRows, setAssessRows] = useState<Array<{ id: string; name: string; assessment: string; score: number }>>([]);
  const [compRows, setCompRows] = useState<Array<{ employee_id: string; full_name: string; readiness_percent: number; gap: number }>>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");

  useEffect(() => {
    setLoading(true);
    Promise.all([
      sopService.getComplianceList({ per_page: 50 }).catch(() => ({ data: [] })),
      assessmentService.getResults({ per_page: 50 }).catch(() => ({ data: [] })),
      competencyService.getGapSummary().catch(() => ({ data: { employees: [] } })),
    ])
      .then(([sRes, aRes, cRes]) => {
        setSopRows(sRes?.data ?? []);
        setAssessRows(aRes?.data ?? []);
        setCompRows(cRes?.data?.employees ?? []);
      })
      .finally(() => setLoading(false));
  }, [locale]);

  const handleExport = async (report: string, format: "csv" | "xlsx") => {
    try {
      const blob = await reportService.exportReport(report, { format });
      triggerBlobDownload(blob, `${report}.${format}`);
      setNoticeType("success");
      setNotice(copy.exportOk);
    } catch (err) {
      setNoticeType("warning");
      setNotice(getApiErrorMessage(err, copy.exportFail));
    }
  };

  return (
    <HrShell activePage="reports" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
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
            </select>
            <button
              type="button"
              onClick={() => handleExport(selectedReport, "csv")}
              className="rounded-sm border border-border-default bg-white px-3.5 py-2 text-xs font-medium hover:bg-surface-selected"
            >
              {copy.exportCsv}
            </button>
            <button
              type="button"
              onClick={() => handleExport(selectedReport, "xlsx")}
              className="rounded-sm bg-brand-navy px-3.5 py-2 text-xs font-medium text-white hover:bg-brand-sidebar"
            >
              {copy.exportXlsx}
            </button>
          </div>
        </div>

        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : (
          <div className="grid gap-6 lg:grid-cols-3">
            <section className="space-y-2">
              <h2 className="text-sm font-semibold">{copy.sopHeading} ({sopRows.length})</h2>
              {sopRows.length === 0 ? (
                <EmptyState message={copy.empty} />
              ) : (
                <div className="overflow-x-auto border-y border-border-default">
                  <table className="w-full border-collapse text-left text-xs">
                    <tbody className="divide-y divide-border-default">
                      {sopRows.slice(0, 10).map((r) => (
                        <tr key={r.id}>
                          <td className="p-2 font-medium">{r.name}</td>
                          <td className="p-2">{r.code}</td>
                          <td className="p-2">{r.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
            <section className="space-y-2">
              <h2 className="text-sm font-semibold">{copy.assessHeading} ({assessRows.length})</h2>
              {assessRows.length === 0 ? (
                <EmptyState message={copy.empty} />
              ) : (
                <div className="overflow-x-auto border-y border-border-default">
                  <table className="w-full border-collapse text-left text-xs">
                    <tbody className="divide-y divide-border-default">
                      {assessRows.slice(0, 10).map((r) => (
                        <tr key={r.id}>
                          <td className="p-2 font-medium">{r.name}</td>
                          <td className="p-2">{r.assessment}</td>
                          <td className="p-2 font-semibold">{r.score}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
            <section className="space-y-2">
              <h2 className="text-sm font-semibold">{copy.compHeading} ({compRows.length})</h2>
              {compRows.length === 0 ? (
                <EmptyState message={copy.empty} />
              ) : (
                <div className="overflow-x-auto border-y border-border-default">
                  <table className="w-full border-collapse text-left text-xs">
                    <tbody className="divide-y divide-border-default">
                      {compRows.slice(0, 10).map((r) => (
                        <tr key={r.employee_id}>
                          <td className="p-2 font-medium">{r.full_name}</td>
                          <td className="p-2">Gap: {r.gap}</td>
                          <td className="p-2 font-semibold">{r.readiness_percent}%</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>
        )}
        {notice && <Toast message={notice} type={noticeType} onClose={() => setNotice("")} />}
      </div>
    </HrShell>
  );
}
