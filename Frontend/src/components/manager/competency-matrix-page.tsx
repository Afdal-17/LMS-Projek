"use client";

import { useEffect, useState } from "react";
import { ManagerShell } from "./manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { competencyService } from "@/lib/competencyService";
import { getApiErrorMessage } from "@/lib/api";

interface GapRow {
  employee_id: string;
  full_name: string;
  total_required: number;
  met_or_exceeded: number;
  gap: number;
  readiness_percent: number;
}

const translations = {
  id: {
    pageTitle: "Matriks Kompetensi",
    subtitle: "Ringkasan pencapaian dan kesenjangan kompetensi anggota tim.",
    emp: "Karyawan",
    req: "Wajib",
    met: "Terpenuhi",
    gap: "Gap",
    readiness: "Kesiapan",
    empty: "Belum ada data kompetensi tim.",
    loading: "Memuat matriks kompetensi...",
    loadFailed: "Gagal memuat matriks kompetensi.",
  },
  en: {
    pageTitle: "Competency Matrix",
    subtitle: "Summary of team competency achievement and gaps.",
    emp: "Employee",
    req: "Required",
    met: "Met",
    gap: "Gap",
    readiness: "Readiness",
    empty: "No team competency data yet.",
    loading: "Loading competency matrix...",
    loadFailed: "Failed to load competency matrix.",
  },
} as const;

export default function ManagerCompetencyMatrixPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [rows, setRows] = useState<GapRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setLoading(true);
    competencyService
      .getGapSummary()
      .then((res) => setRows(res?.data?.employees ?? []))
      .catch((err) => setNotice(getApiErrorMessage(err, copy.loadFailed)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  return (
    <ManagerShell activePage="competencies" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>
        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : rows.length === 0 ? (
          <EmptyState message={copy.empty} />
        ) : (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[650px] border-collapse text-left text-sm">
              <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                <tr>
                  <th className="p-3">{copy.emp}</th>
                  <th className="p-3">{copy.req}</th>
                  <th className="p-3">{copy.met}</th>
                  <th className="p-3">{copy.gap}</th>
                  <th className="p-3">{copy.readiness}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {rows.map((r) => (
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
        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </ManagerShell>
  );
}
