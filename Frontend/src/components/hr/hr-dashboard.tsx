"use client";

import { useEffect, useState } from "react";
import { HrShell } from "./hr-shell";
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

interface HrStats {
  employees: number;
  learning_completion_percent?: number;
  assignments_overdue?: number;
  sop_compliance_percent: number;
  learning_performance?: DepartmentPerf[];
  tasks_requiring_attention?: TasksAttention;
  recent_activities?: RecentActivityItem[];
}

const translations = {
  id: {
    pageTitle: "Dashboard HR",
    subtitle: "Selamat datang di ruang kerja HR",
    employees: "Karyawan",
    completed: "Selesai",
    overdue: "Terlambat",
    sopCompliance: "Kepatuhan SOP",
    loading: "Memuat metrik HR...",
    loadFailed: "Gagal memuat metrik HR.",
  },
  en: {
    pageTitle: "HR Dashboard",
    subtitle: "Welcome to your hr workspace",
    employees: "Employees",
    completed: "Completed",
    overdue: "Overdue",
    sopCompliance: "SOP Compliance",
    loading: "Loading HR metrics...",
    loadFailed: "Failed to load HR metrics.",
  },
} as const;

export default function HrDashboard() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [stats, setStats] = useState<HrStats | null>(null);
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
        { label: copy.employees, value: stats.employees },
        { label: copy.completed, value: `${stats.learning_completion_percent ?? 0}%` },
        { label: copy.overdue, value: String(stats.assignments_overdue ?? 0).padStart(2, "0") },
        { label: copy.sopCompliance, value: `${stats.sop_compliance_percent ?? 0}%` },
      ]
    : [];

  return (
    <HrShell activePage="dashboard" locale={locale} onLocaleChange={setLocale} pageTitle={copy.pageTitle}>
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
    </HrShell>
  );
}
