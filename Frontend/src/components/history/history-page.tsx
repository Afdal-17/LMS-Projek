"use client";

import { useEffect, useMemo, useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { dashboardService } from "@/lib/dashboardService";
import { getApiErrorMessage } from "@/lib/api";

type ActivityType = "assessment" | "course" | "sop";
type ActivityItem = {
  type: ActivityType;
  title: string;
  result: string;
  score: number | null;
  date: string;
};

type ActivityFilter = "all" | ActivityType;
type DateRange = "7" | "30" | "90" | "all";

const translations = {
  id: {
    pageTitle: "Riwayat",
    subtitle: "Catatan belajar, asesmen, dan konfirmasi Anda.",
    typeFilter: "Jenis",
    dateRange: "Rentang tanggal",
    allTypes: "Semua jenis",
    types: {
      assessment: "Asesmen",
      course: "Kursus",
      sop: "Konfirmasi SOP",
    },
    ranges: {
      "7": "7 hari terakhir",
      "30": "30 hari terakhir",
      "90": "90 hari terakhir",
      all: "Semua waktu",
    },
    date: "Tanggal",
    activity: "Aktivitas",
    type: "Jenis",
    result: "Hasil",
    detail: "Skor",
    results: {
      passed: "Lulus",
      failed: "Tidak Lulus",
      completed: "Selesai",
      confirmed: "Dikonfirmasi",
    } as Record<string, string>,
    loading: "Memuat riwayat...",
    loadFailed: "Gagal memuat riwayat aktivitas.",
    empty: "Belum ada riwayat aktivitas untuk ditampilkan.",
  },
  en: {
    pageTitle: "History",
    subtitle: "Your learning, assessment, and confirmation records.",
    typeFilter: "Type",
    dateRange: "Date range",
    allTypes: "All types",
    types: {
      assessment: "Assessment",
      course: "Course",
      sop: "SOP confirmation",
    },
    ranges: {
      "7": "Last 7 days",
      "30": "Last 30 days",
      "90": "Last 90 days",
      all: "All time",
    },
    date: "Date",
    activity: "Activity",
    type: "Type",
    result: "Result",
    detail: "Score",
    results: {
      passed: "Passed",
      failed: "Failed",
      completed: "Completed",
      confirmed: "Confirmed",
    } as Record<string, string>,
    loading: "Loading history...",
    loadFailed: "Failed to load activity history.",
    empty: "There is no activity history to display.",
  },
} as const;

export default function HistoryPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [typeFilter, setTypeFilter] = useState<ActivityFilter>("all");
  const [dateRange, setDateRange] = useState<DateRange>("90");
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [nowTs, setNowTs] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const copy = translations[locale];

  useEffect(() => {
    setNowTs(Date.now());
    setLoading(true);
    dashboardService
      .getHistory()
      .then((res) => setActivities(res?.data ?? []))
      .catch((err) => {
        setActivities([]);
        setNotice(getApiErrorMessage(err, copy.loadFailed));
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const filteredActivities = useMemo(() => {
    const earliest =
      dateRange === "all" || nowTs === 0 ? null : nowTs - Number(dateRange) * 24 * 60 * 60 * 1000;

    return activities.filter((activity) => {
      const matchesType = typeFilter === "all" || activity.type === typeFilter;
      const ts = new Date(activity.date).getTime();
      const matchesDate = !earliest || ts >= earliest;
      return matchesType && matchesDate;
    });
  }, [activities, dateRange, nowTs, typeFilter]);

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(date));

  return (
    <EmployeeShell
      activePage="history"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <div className="mt-6 flex flex-wrap gap-6">
        <label className="flex w-full max-w-[264px] flex-col gap-2 text-sm font-medium text-text-primary">
          {copy.typeFilter}
          <select
            className="h-11 border border-[#D1D5DB] bg-white px-4 font-normal text-text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onChange={(event) => setTypeFilter(event.target.value as ActivityFilter)}
            value={typeFilter}
          >
            <option value="all">{copy.allTypes}</option>
            <option value="assessment">{copy.types.assessment}</option>
            <option value="course">{copy.types.course}</option>
            <option value="sop">{copy.types.sop}</option>
          </select>
        </label>

        <label className="flex w-full max-w-[264px] flex-col gap-2 text-sm font-medium text-text-primary">
          {copy.dateRange}
          <select
            className="h-11 border border-[#D1D5DB] bg-white px-4 font-normal text-text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onChange={(event) => setDateRange(event.target.value as DateRange)}
            value={dateRange}
          >
            <option value="7">{copy.ranges["7"]}</option>
            <option value="30">{copy.ranges["30"]}</option>
            <option value="90">{copy.ranges["90"]}</option>
            <option value="all">{copy.ranges.all}</option>
          </select>
        </label>
      </div>

      {loading ? (
        <p className="mt-6 text-sm text-text-secondary">{copy.loading}</p>
      ) : filteredActivities.length > 0 ? (
        <div className="mt-9 overflow-x-auto border border-[#D1D5DB]">
          <table className="w-full min-w-[880px] table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[15%]" />
              <col className="w-[39%]" />
              <col className="w-[15%]" />
              <col className="w-[16%]" />
              <col className="w-[15%]" />
            </colgroup>
            <thead>
              <tr className="h-[53px] border-b border-[#D1D5DB] bg-[#F3F4F6] text-sm font-semibold text-text-primary">
                <th className="px-5">{copy.date}</th>
                <th className="px-5">{copy.activity}</th>
                <th className="px-5">{copy.type}</th>
                <th className="px-5">{copy.result}</th>
                <th className="px-5">{copy.detail}</th>
              </tr>
            </thead>
            <tbody>
              {filteredActivities.map((activity, idx) => (
                <tr
                  className="h-16 border-b border-[#D1D5DB] text-sm text-text-primary last:border-b-0"
                  key={`${activity.date}-${activity.title}-${idx}`}
                >
                  <td className="px-5">{formatDate(activity.date)}</td>
                  <th className="px-5 text-left font-semibold">{activity.title}</th>
                  <td className="px-5">{copy.types[activity.type] ?? activity.type}</td>
                  <td className="px-5">
                    <span
                      className={`inline-flex rounded-sm px-2.5 py-1.5 text-xs ${
                        activity.result === "passed" || activity.result === "completed" || activity.result === "confirmed"
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "bg-[#FEE2E2] text-[#B91C1C]"
                      }`}
                    >
                      {copy.results[activity.result] ?? activity.result}
                    </span>
                  </td>
                  <td className="px-5">{activity.score !== null ? activity.score : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-6">
          <EmptyState message={copy.empty} />
        </div>
      )}

      {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
    </EmployeeShell>
  );
}
