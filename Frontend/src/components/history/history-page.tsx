"use client";

import { useMemo, useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { EmptyState } from "@/components/ui/empty-error-state";

type ActivityType = "assessment" | "course" | "sop";
type ActivityResult = "passed" | "completed" | "confirmed" | "incomplete";
type Activity = {
  date: string;
  activity: string;
  type: ActivityType;
  result: ActivityResult;
  detail: string;
  score?: string;
};

const activities: Record<"id" | "en", Activity[]> = {
  id: [
    {
      date: "2026-12-01",
      activity: "Keselamatan dan Kesehatan Kerja",
      type: "assessment",
      result: "passed",
      detail: "Percobaan 1",
      score: "85 / 100",
    },
    {
      date: "2026-11-28",
      activity: "Orientasi Karyawan Baru",
      type: "course",
      result: "completed",
      detail: "5 dari 5 modul",
    },
    {
      date: "2026-11-25",
      activity: "SOP Penerimaan Barang",
      type: "sop",
      result: "confirmed",
      detail: "Versi 1.2",
    },
    {
      date: "2026-11-22",
      activity: "Keamanan Informasi Dasar",
      type: "assessment",
      result: "passed",
      detail: "Percobaan 2",
      score: "80 / 100",
    },
    {
      date: "2026-11-18",
      activity: "Etika dan Kepatuhan Kerja",
      type: "course",
      result: "incomplete",
      detail: "Percobaan 1",
    },
  ],
  en: [
    {
      date: "2026-12-01",
      activity: "Occupational Health and Safety",
      type: "assessment",
      result: "passed",
      detail: "Attempt 1",
      score: "85 / 100",
    },
    {
      date: "2026-11-28",
      activity: "New Employee Orientation",
      type: "course",
      result: "completed",
      detail: "5 of 5 modules",
    },
    {
      date: "2026-11-25",
      activity: "Goods Receiving SOP",
      type: "sop",
      result: "confirmed",
      detail: "Version 1.2",
    },
    {
      date: "2026-11-22",
      activity: "Information Security Basics",
      type: "assessment",
      result: "passed",
      detail: "Attempt 2",
      score: "80 / 100",
    },
    {
      date: "2026-11-18",
      activity: "Workplace Ethics and Compliance",
      type: "course",
      result: "incomplete",
      detail: "Attempt 1",
    },
  ],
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
    detail: "Keterangan",
    results: {
      passed: "Lulus",
      completed: "Selesai",
      confirmed: "Dikonfirmasi",
      incomplete: "Belum Selesai",
    },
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
    detail: "Details",
    results: {
      passed: "Passed",
      completed: "Completed",
      confirmed: "Confirmed",
      incomplete: "Incomplete",
    },
    empty: "There is no activity history to display.",
  },
} as const;

export default function HistoryPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [typeFilter, setTypeFilter] = useState<ActivityFilter>("all");
  const [dateRange, setDateRange] = useState<DateRange>("30");
  const copy = translations[locale];

  const filteredActivities = useMemo(() => {
    const now = new Date("2026-12-08T00:00:00");
    const earliestDate =
      dateRange === "all"
        ? null
        : new Date(now.getTime() - Number(dateRange) * 24 * 60 * 60 * 1000);

    return activities[locale].filter((activity) => {
      const matchesType =
        typeFilter === "all" || activity.type === typeFilter;
      const activityDate = new Date(`${activity.date}T00:00:00`);
      const matchesDate = !earliestDate || activityDate >= earliestDate;

      return matchesType && matchesDate;
    });
  }, [dateRange, locale, typeFilter]);

  const formatDate = (date: string) =>
    new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }).format(new Date(`${date}T00:00:00`));

  const resultLabel: Record<ActivityResult, string> = copy.results;
  const typeLabel: Record<Activity["type"], string> = copy.types;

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
            onChange={(event) =>
              setTypeFilter(event.target.value as ActivityFilter)
            }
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
            onChange={(event) =>
              setDateRange(event.target.value as DateRange)
            }
            value={dateRange}
          >
            <option value="7">{copy.ranges["7"]}</option>
            <option value="30">{copy.ranges["30"]}</option>
            <option value="90">{copy.ranges["90"]}</option>
            <option value="all">{copy.ranges.all}</option>
          </select>
        </label>
      </div>

      {filteredActivities.length > 0 ? (
        <div className="mt-9 overflow-x-auto border border-[#D1D5DB]">
          <table className="w-full min-w-[880px] table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[12%]" />
              <col className="w-[36%]" />
              <col className="w-[13%]" />
              <col className="w-[15%]" />
              <col className="w-[24%]" />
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
              {filteredActivities.map((activity) => (
                <tr
                  className="h-20 border-b border-[#D1D5DB] text-sm text-text-primary last:border-b-0"
                  key={`${activity.date}-${activity.activity}`}
                >
                  <td className="px-5">{formatDate(activity.date)}</td>
                  <th className="px-5 text-left font-semibold">
                    {activity.activity}
                  </th>
                  <td className="px-5">{typeLabel[activity.type]}</td>
                  <td className="px-5">
                    <span
                      className={`inline-flex rounded-sm px-2.5 py-2 ${
                        activity.result === "passed"
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : activity.result === "incomplete"
                            ? "bg-[#FEE2E2] text-[#B91C1C]"
                            : "bg-[#F3F4F6] text-text-secondary"
                      }`}
                    >
                      {resultLabel[activity.result]}
                      {activity.score ? ` · ${activity.score}` : ""}
                    </span>
                  </td>
                  <td className="px-5">{activity.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState message={copy.empty} />
      )}
    </EmployeeShell>
  );
}
