"use client";

import { useEffect, useState } from "react";
import { ManagerShell } from "./manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { reportService } from "@/lib/reportService";
import { sopService } from "@/lib/sopService";
import { assessmentService } from "@/lib/assessmentService";
import { getApiErrorMessage, triggerBlobDownload } from "@/lib/api";

const translations = {
  id: {
    pageTitle: "Laporan Tim",
    subtitle: "Ringkasan kepatuhan SOP dan hasil asesmen tim dengan ekspor CSV/XLSX.",
    exportCsv: "Ekspor CSV",
    exportXlsx: "Ekspor XLSX",
    sopHeading: "Kepatuhan SOP",
    assessHeading: "Hasil Asesmen",
    empCol: "Karyawan",
    sopCol: "SOP",
    statusCol: "Status",
    assessCol: "Asesmen",
    scoreCol: "Skor",
    sopStatuses: {
      confirmed: "Terkonfirmasi",
      notConfirmed: "Belum Dikonfirmasi",
      overdue: "Terlambat",
    } as Record<string, string>,
    empty: "Belum ada data laporan tim.",
    loading: "Memuat laporan tim...",
    exportOk: "Laporan tim berhasil diunduh.",
    exportFail: "Gagal mengekspor laporan.",
  },
  en: {
    pageTitle: "Team Reports",
    subtitle: "Team SOP compliance and assessment results with CSV/XLSX export.",
    exportCsv: "Export CSV",
    exportXlsx: "Export XLSX",
    sopHeading: "SOP Compliance",
    assessHeading: "Assessment Results",
    empCol: "Employee",
    sopCol: "SOP",
    statusCol: "Status",
    assessCol: "Assessment",
    scoreCol: "Score",
    sopStatuses: {
      confirmed: "Confirmed",
      notConfirmed: "Not Confirmed",
      overdue: "Overdue",
    } as Record<string, string>,
    empty: "No team report data yet.",
    loading: "Loading team reports...",
    exportOk: "Team report downloaded.",
    exportFail: "Failed to export report.",
  },
} as const;

export default function TeamReportsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [selectedReport, setSelectedReport] = useState("sop-acknowledgement");
  const [sopRows, setSopRows] = useState<Array<{ id: string; name: string; code: string; status: string }>>([]);
  const [assessRows, setAssessRows] = useState<Array<{ id: string; name: string; assessment: string; score: number; result: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [noticeType, setNoticeType] = useState<"success" | "warning">("success");

  useEffect(() => {
    setLoading(true);
    Promise.all([
      sopService.getComplianceList({ per_page: 50 }).catch(() => ({ data: [] })),
      assessmentService.getResults({ per_page: 50 }).catch(() => ({ data: [] })),
    ])
      .then(([sRes, aRes]) => {
        setSopRows(sRes?.data ?? []);
        setAssessRows(aRes?.data ?? []);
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
    <ManagerShell activePage="reports" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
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
              <option value="sop-acknowledgement">SOP Acknowledgement</option>
              <option value="employee-learning-history">Employee Learning History</option>
              <option value="assessment-results">Assessment Results</option>
              <option value="practical-evaluation-results">Practical Evaluation Results</option>
              <option value="competency-gap-analysis">Competency Gap Analysis</option>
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
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="space-y-2">
              <h2 className="text-base font-semibold">{copy.sopHeading}</h2>
              {sopRows.length === 0 ? (
                <EmptyState message={copy.empty} />
              ) : (
                <div className="overflow-x-auto border-y border-border-default">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                      <tr>
                        <th className="p-3">{copy.empCol}</th>
                        <th className="p-3">{copy.sopCol}</th>
                        <th className="p-3">{copy.statusCol}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-default">
                      {sopRows.map((r) => (
                        <tr key={r.id}>
                          <td className="p-3">{r.name}</td>
                          <td className="p-3">{r.code}</td>
                          <td className="p-3">{copy.sopStatuses[r.status] ?? r.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
            <section className="space-y-2">
              <h2 className="text-base font-semibold">{copy.assessHeading}</h2>
              {assessRows.length === 0 ? (
                <EmptyState message={copy.empty} />
              ) : (
                <div className="overflow-x-auto border-y border-border-default">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                      <tr>
                        <th className="p-3">{copy.empCol}</th>
                        <th className="p-3">{copy.assessCol}</th>
                        <th className="p-3">{copy.scoreCol}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border-default">
                      {assessRows.map((r) => (
                        <tr key={r.id}>
                          <td className="p-3">{r.name}</td>
                          <td className="p-3">{r.assessment}</td>
                          <td className="p-3 font-semibold">{r.score}</td>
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
    </ManagerShell>
  );
}
