"use client";

import { useEffect, useState } from "react";
import { SuperadminShell } from "./superadmin-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import {
  DashboardKpiGrid,
  DashboardWireframePanels,
  type DepartmentPerf,
  type RecentActivityItem,
  type TasksAttention,
} from "@/components/ui/dashboard-panels";
import { dashboardService } from "@/lib/dashboardService";
import { reportService } from "@/lib/reportService";
import { getApiErrorMessage } from "@/lib/api";

interface GlobalStats {
  employees: number;
  learning_completion_percent?: number;
  sop_compliance_percent?: number;
  competency_coverage_percent?: number;
  learning_performance?: DepartmentPerf[];
  tasks_requiring_attention?: TasksAttention;
  recent_activities?: RecentActivityItem[];
}

interface AuditLogRow {
  id: string;
  event_category: string;
  action: string;
  entity_type?: string;
  created_at?: string;
  actor?: { email?: string } | null;
}

const translations = {
  id: {
    pageTitle: "Dashboard Superadmin",
    subtitle: "Selamat datang di ruang kerja Superadmin",
    metrics: {
      employees: "Karyawan Aktif",
      learningCompletion: "Penyelesaian Belajar",
      sopCompliance: "Kepatuhan SOP",
      competencyCoverage: "Cakupan Kompetensi",
    },
    recentLogs: "Audit Log Terbaru",
    emptyLogs: "Belum ada catatan audit terbaru.",
    loadFailed: "Gagal memuat data dashboard.",
    loading: "Memuat data dashboard...",
    time: "Waktu",
    actor: "Aktor",
    category: "Kategori",
    action: "Aksi",
  },
  en: {
    pageTitle: "Superadmin Dashboard",
    subtitle: "Welcome to your superadmin workspace",
    metrics: {
      employees: "Active Employees",
      learningCompletion: "Learning Completion",
      sopCompliance: "SOP Compliance",
      competencyCoverage: "Competency Coverage",
    },
    recentLogs: "Recent Audit Logs",
    emptyLogs: "No recent audit logs.",
    loadFailed: "Failed to load dashboard data.",
    loading: "Loading dashboard...",
    time: "Time",
    actor: "Actor",
    category: "Category",
    action: "Action",
  },
} as const;

export default function SuperadminDashboard() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [stats, setStats] = useState<GlobalStats | null>(null);
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setLoading(true);
    Promise.all([
      dashboardService.getStats(),
      reportService.getAuditLogs({ per_page: 5 }).catch(() => ({ data: [] })),
    ])
      .then(([statsRes, logsRes]) => {
        setStats(statsRes?.data ?? null);
        setLogs(logsRes?.data ?? []);
      })
      .catch((err) => {
        setNotice(getApiErrorMessage(err, copy.loadFailed));
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const kpis = stats
    ? [
        { label: copy.metrics.employees, value: stats.employees },
        { label: copy.metrics.learningCompletion, value: `${stats.learning_completion_percent ?? 0}%` },
        { label: copy.metrics.sopCompliance, value: `${stats.sop_compliance_percent ?? 0}%` },
        { label: copy.metrics.competencyCoverage, value: `${stats.competency_coverage_percent ?? 0}%` },
      ]
    : [];

  return (
    <SuperadminShell activePage="dashboard" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>

        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : (
          <>
            <DashboardKpiGrid items={kpis} />
            <DashboardWireframePanels
              locale={locale}
              performance={stats?.learning_performance ?? []}
              attention={stats?.tasks_requiring_attention}
              recent={stats?.recent_activities ?? []}
            />
          </>
        )}

        <section className="space-y-3">
          <h2 className="text-base font-semibold text-text-primary">{copy.recentLogs}</h2>
          {logs.length === 0 ? (
            <EmptyState message={copy.emptyLogs} />
          ) : (
            <div className="overflow-x-auto border-y border-border-default">
              <table className="w-full min-w-[680px] border-collapse text-left text-sm">
                <thead className="border-b border-border-default bg-[#F9FAFB] text-xs font-semibold text-text-secondary">
                  <tr>
                    <th className="p-3">{copy.time}</th>
                    <th className="p-3">{copy.actor}</th>
                    <th className="p-3">{copy.category}</th>
                    <th className="p-3">{copy.action}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-default">
                  {logs.map((l) => (
                    <tr key={l.id}>
                      <td className="p-3 text-text-secondary">
                        {l.created_at ? new Date(l.created_at).toLocaleString(locale === "id" ? "id-ID" : "en-GB") : "—"}
                      </td>
                      <td className="p-3 font-medium">{l.actor?.email || "System"}</td>
                      <td className="p-3">{l.event_category}</td>
                      <td className="p-3 text-text-secondary">{l.action}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </SuperadminShell>
  );
}
