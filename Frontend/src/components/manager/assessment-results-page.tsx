"use client";

import { useMemo, useState } from "react";
import { ManagerShell } from "@/components/manager/manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { EmptyState } from "@/components/ui/empty-error-state";

type AssessmentId = "safety" | "goodsHandling" | "goodsReceiving";
type AssessmentFilter = "all" | AssessmentId;
type PeriodFilter = "all" | "7" | "30" | "90";
type AssessmentResult = "passed" | "failed";

type AssessmentRecord = {
  name: string;
  assessment: AssessmentId;
  attempt: number;
  score: number;
  result: AssessmentResult;
  date: string;
};

const assessmentNames: Record<
  "id" | "en",
  Record<AssessmentId, string>
> = {
  id: {
    safety: "Keselamatan Kerja",
    goodsHandling: "Penanganan Barang",
    goodsReceiving: "Penerimaan Barang",
  },
  en: {
    safety: "Workplace Safety",
    goodsHandling: "Goods Handling",
    goodsReceiving: "Goods Receiving",
  },
};

const records: AssessmentRecord[] = [
  {
    name: "Andi Pratama",
    assessment: "safety",
    attempt: 1,
    score: 85,
    result: "passed",
    date: "2026-12-06",
  },
  {
    name: "Budi Santoso",
    assessment: "safety",
    attempt: 2,
    score: 80,
    result: "passed",
    date: "2026-12-06",
  },
  {
    name: "Citra Lestari",
    assessment: "safety",
    attempt: 1,
    score: 75,
    result: "passed",
    date: "2026-12-06",
  },
  {
    name: "Dewi Anggraini",
    assessment: "safety",
    attempt: 1,
    score: 90,
    result: "passed",
    date: "2026-12-06",
  },
  {
    name: "Eko Saputra",
    assessment: "safety",
    attempt: 2,
    score: 60,
    result: "failed",
    date: "2026-12-06",
  },
  {
    name: "Andi Pratama",
    assessment: "goodsHandling",
    attempt: 1,
    score: 78,
    result: "passed",
    date: "2026-11-28",
  },
  {
    name: "Budi Santoso",
    assessment: "goodsHandling",
    attempt: 1,
    score: 68,
    result: "failed",
    date: "2026-11-25",
  },
  {
    name: "Siti Rahmah",
    assessment: "goodsReceiving",
    attempt: 1,
    score: 88,
    result: "passed",
    date: "2026-11-22",
  },
];

const translations = {
  id: {
    pageTitle: "Hasil Asesmen",
    subtitle: "Nilai dan percobaan asesmen tim.",
    allAssessments: "Semua asesmen",
    period: "Periode",
    periods: {
      all: "Semua periode",
      "7": "7 hari terakhir",
      "30": "30 hari terakhir",
      "90": "90 hari terakhir",
    },
    passedSummary: (passed: number, total: number) =>
      `Lulus ${passed} dari ${total}`,
    average: "Rata-rata nilai",
    name: "Nama",
    assessment: "Asesmen",
    attempt: "Percobaan",
    score: "Nilai",
    result: "Hasil",
    date: "Tanggal",
    results: {
      passed: "Lulus",
      failed: "Tidak lulus",
    },
    noResults: "Tidak ada hasil asesmen untuk filter yang dipilih.",
  },
  en: {
    pageTitle: "Assessment Results",
    subtitle: "Team assessment scores and attempts.",
    allAssessments: "All assessments",
    period: "Period",
    periods: {
      all: "All time",
      "7": "Last 7 days",
      "30": "Last 30 days",
      "90": "Last 90 days",
    },
    passedSummary: (passed: number, total: number) =>
      `${passed} of ${total} passed`,
    average: "Average score",
    name: "Name",
    assessment: "Assessment",
    attempt: "Attempt",
    score: "Score",
    result: "Result",
    date: "Date",
    results: {
      passed: "Passed",
      failed: "Failed",
    },
    noResults: "No assessment results match the selected filters.",
  },
} as const;

function formatDate(date: string, locale: "id" | "en") {
  return new Intl.DateTimeFormat(locale === "id" ? "id-ID" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

export default function AssessmentResultsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [assessmentFilter, setAssessmentFilter] =
    useState<AssessmentFilter>("safety");
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>("all");
  const copy = translations[locale];

  const filteredRecords = useMemo(() => {
    const now = new Date("2026-12-10T00:00:00");
    const earliestDate =
      periodFilter === "all"
        ? null
        : new Date(now.getTime() - Number(periodFilter) * 24 * 60 * 60 * 1000);

    return records.filter((record) => {
      const matchesAssessment =
        assessmentFilter === "all" ||
        record.assessment === assessmentFilter;
      const recordDate = new Date(`${record.date}T00:00:00`);
      const matchesPeriod = !earliestDate || recordDate >= earliestDate;
      return matchesAssessment && matchesPeriod;
    });
  }, [assessmentFilter, periodFilter]);

  const passedCount = filteredRecords.filter(
    (record) => record.result === "passed",
  ).length;
  const averageScore =
    filteredRecords.length === 0
      ? 0
      : Math.round(
          filteredRecords.reduce((sum, record) => sum + record.score, 0) /
            filteredRecords.length,
        );

  return (
    <ManagerShell
      activePage="assessments"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <div className="mt-6 flex flex-wrap gap-4">
        <label className="flex h-10 w-full max-w-[208px] items-center border border-border-default px-3 text-sm text-text-primary">
          <span className="sr-only">{copy.assessment}</span>
          <select
            className="w-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onChange={(event) =>
              setAssessmentFilter(event.target.value as AssessmentFilter)
            }
            value={assessmentFilter}
          >
            <option value="all">{copy.allAssessments}</option>
            <option value="safety">{assessmentNames[locale].safety}</option>
            <option value="goodsHandling">
              {assessmentNames[locale].goodsHandling}
            </option>
            <option value="goodsReceiving">
              {assessmentNames[locale].goodsReceiving}
            </option>
          </select>
        </label>

        <label className="flex h-10 w-full max-w-[208px] items-center border border-border-default px-3 text-sm text-text-primary">
          <span className="sr-only">{copy.period}</span>
          <select
            className="w-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onChange={(event) =>
              setPeriodFilter(event.target.value as PeriodFilter)
            }
            value={periodFilter}
          >
            {(["all", "7", "30", "90"] as const).map((period) => (
              <option key={period} value={period}>
                {copy.periods[period]}
              </option>
            ))}
          </select>
        </label>
        <FilterTrigger
          fields={[
            {
              key: "assessment",
              label: copy.assessment,
              onChange: (value) =>
                setAssessmentFilter(value as AssessmentFilter),
              options: [
                { value: "all", label: copy.allAssessments },
                { value: "safety", label: assessmentNames[locale].safety },
                {
                  value: "goodsHandling",
                  label: assessmentNames[locale].goodsHandling,
                },
                {
                  value: "goodsReceiving",
                  label: assessmentNames[locale].goodsReceiving,
                },
              ],
              placeholder: copy.assessment,
              value: assessmentFilter,
            },
            {
              key: "period",
              label: copy.period,
              onChange: (value) => setPeriodFilter(value as PeriodFilter),
              options: (["all", "7", "30", "90"] as const).map((period) => ({
                label: copy.periods[period],
                value: period,
              })),
              placeholder: copy.period,
              value: periodFilter,
            },
          ]}
          onReset={() => {
            setAssessmentFilter("all");
            setPeriodFilter("all");
          }}
        />
      </div>

      <div
        aria-live="polite"
        className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-text-primary"
      >
        <p>{copy.passedSummary(passedCount, filteredRecords.length)}</p>
        <p>
          {copy.average} {averageScore}
        </p>
      </div>

      {filteredRecords.length > 0 ? (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full min-w-[820px] table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[22%]" />
              <col className="w-[29%]" />
              <col className="w-[13%]" />
              <col className="w-[8%]" />
              <col className="w-[17%]" />
              <col className="w-[11%]" />
            </colgroup>
            <thead>
              <tr className="h-12 border-b border-border-default bg-[#F3F4F6] text-sm font-medium text-text-primary">
                <th className="px-3 font-medium">{copy.name}</th>
                <th className="px-3 font-medium">{copy.assessment}</th>
                <th className="px-3 font-medium">{copy.attempt}</th>
                <th className="px-3 font-medium">{copy.score}</th>
                <th className="px-3 font-medium">{copy.result}</th>
                <th className="px-3 font-medium">{copy.date}</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecords.map((record) => (
                <tr
                  className="h-16 border-b border-border-default text-sm text-text-primary"
                  key={`${record.name}-${record.assessment}-${record.attempt}`}
                >
                  <th className="px-3 text-left font-medium">{record.name}</th>
                  <td className="px-3">
                    {assessmentNames[locale][record.assessment]}
                  </td>
                  <td className="px-3">{record.attempt}</td>
                  <td className="px-3">{record.score}</td>
                  <td className="px-3">
                    <span
                      className={`inline-flex min-w-[96px] rounded-sm px-2 py-1 text-xs leading-[18px] ${
                        record.result === "passed"
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : "bg-[#FEE2E2] text-[#B91C1C]"
                      }`}
                    >
                      {copy.results[record.result]}
                    </span>
                  </td>
                  <td className="px-3 whitespace-nowrap text-text-secondary">
                    {formatDate(record.date, locale)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState message={copy.noResults} />
      )}
    </ManagerShell>
  );
}
