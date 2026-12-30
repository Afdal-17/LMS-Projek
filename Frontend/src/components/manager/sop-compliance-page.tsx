"use client";

import { useEffect, useState } from "react";
import { ManagerShell } from "./manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { sopService } from "@/lib/sopService";
import { getApiErrorMessage } from "@/lib/api";

interface ComplianceRow {
  id: string;
  name: string;
  code: string;
  title: string;
  version: string;
  status: string;
  due: string | null;
}

const translations = {
  id: {
    pageTitle: "Kepatuhan SOP",
    subtitle: "Status konfirmasi SOP anggota tim Anda.",
    name: "Karyawan",
    code: "Kode SOP",
    title: "Judul",
    version: "Versi",
    status: "Status",
    due: "Tenggat",
    statuses: {
      confirmed: "Terkonfirmasi",
      notConfirmed: "Belum Dikonfirmasi",
      overdue: "Terlambat",
    } as Record<string, string>,
    empty: "Belum ada data kepatuhan SOP tim.",
    loading: "Memuat data...",
    loadFailed: "Gagal memuat kepatuhan SOP tim.",
  },
  en: {
    pageTitle: "SOP Compliance",
    subtitle: "SOP acknowledgement status for your team.",
    name: "Employee",
    code: "SOP Code",
    title: "Title",
    version: "Version",
    status: "Status",
    due: "Due Date",
    statuses: {
      confirmed: "Confirmed",
      notConfirmed: "Not Confirmed",
      overdue: "Overdue",
    } as Record<string, string>,
    empty: "No team SOP compliance records yet.",
    loading: "Loading data...",
    loadFailed: "Failed to load team SOP compliance.",
  },
} as const;

export default function ManagerSopCompliancePage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [rows, setRows] = useState<ComplianceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setLoading(true);
    sopService
      .getComplianceList({ per_page: 50 })
      .then((res) => setRows(res?.data ?? []))
      .catch((err) => setNotice(getApiErrorMessage(err, copy.loadFailed)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  return (
    <ManagerShell activePage="sop" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>
        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : rows.length === 0 ? (
          <EmptyState message={copy.empty} />
        ) : (
          <div className="overflow-x-auto border-y border-border-default">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                <tr>
                  <th className="p-3">{copy.name}</th>
                  <th className="p-3">{copy.code}</th>
                  <th className="p-3">{copy.title}</th>
                  <th className="p-3">{copy.version}</th>
                  <th className="p-3">{copy.status}</th>
                  <th className="p-3">{copy.due}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-default">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="p-3 font-medium">{r.name}</td>
                    <td className="p-3 text-text-secondary">{r.code}</td>
                    <td className="p-3">{r.title}</td>
                    <td className="p-3">{r.version}</td>
                    <td className="p-3">
                      <span
                        className={`rounded-sm px-2 py-0.5 text-xs ${
                          r.status === "confirmed"
                            ? "bg-emerald-50 text-emerald-700"
                            : r.status === "overdue"
                              ? "bg-red-50 text-red-600"
                              : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {copy.statuses[r.status] ?? r.status}
                      </span>
                    </td>
                    <td className="p-3 text-text-secondary">{r.due || "—"}</td>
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
