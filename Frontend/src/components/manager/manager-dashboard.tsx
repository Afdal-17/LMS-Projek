"use client";

import { useEffect, useState } from "react";
import { ManagerShell } from "./manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { Toast } from "@/components/ui/toast";
import {
  DashboardKpiGrid,
  DashboardWireframePanels,
  type DepartmentPerf,
  type RecentActivityItem,
  type TasksAttention,
} from "@/components/ui/dashboard-panels";
import { dashboardService } from "@/lib/dashboardService";
import { getApiErrorMessage } from "@/lib/api";

interface TeamStats {
  team_size: number;
  learning_completion_percent?: number;
  at_risk_count?: number;
  pending_evaluations: number;
  learning_performance?: DepartmentPerf[];
  tasks_requiring_attention?: TasksAttention;
  recent_activities?: RecentActivityItem[];
}

const translations = {
  id: {
    pageTitle: "Dashboard Manager",
    subtitle: "Selamat datang di ruang kerja Manager",
    teamSize: "Anggota Tim",
    completion: "Penyelesaian",
    atRisk: "Berisiko (Terlambat)",
    pendingEval: "Evaluasi Menunggu",
    loading: "Memuat data tim...",
    loadFailed: "Gagal memuat metrik dashboard tim.",
  },
  en: {
    pageTitle: "Manager Dashboard",
    subtitle: "Welcome to your manager workspace",
    teamSize: "Team Members",
    completion: "Completion",
    atRisk: "At Risk",
    pendingEval: "Pending Evaluations",
    loading: "Loading team data...",
    loadFailed: "Failed to load team dashboard metrics.",
  },
} as const;

export default function ManagerDashboard() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [stats, setStats] = useState<TeamStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setLoading(true);
    dashboardService
      .getStats()
      .then((res) => setStats(res?.data ?? null))
      .catch((err) => setNotice(getApiErrorMessage(err, copy.loadFailed)))
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const cards = stats
    ? [
        { label: copy.teamSize, value: stats.team_size },
        { label: copy.completion, value: `${stats.learning_completion_percent ?? 0}%` },
        { label: copy.atRisk, value: String(stats.at_risk_count ?? 0).padStart(2, "0") },
        { label: copy.pendingEval, value: String(stats.pending_evaluations ?? 0).padStart(2, "0") },
      ]
    : [];

  return (
    <ManagerShell activePage="dashboard" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
      <div className="space-y-6">
        <p className="text-sm text-text-secondary">{copy.subtitle}</p>
        {loading ? (
          <p className="text-sm text-text-secondary">{copy.loading}</p>
        ) : (
          <>
            <DashboardKpiGrid items={cards} />
            <DashboardWireframePanels
              locale={locale}
              performance={stats?.learning_performance ?? []}
              attention={stats?.tasks_requiring_attention}
              recent={stats?.recent_activities ?? []}
            />
          </>
        )}
        {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
      </div>
    </ManagerShell>
  );
}
