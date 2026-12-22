"use client";

import { useMemo, useState } from "react";
import { ManagerShell } from "@/components/manager/manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { FilterTrigger } from "@/components/ui/filter-trigger";
import { ExportPanel } from "@/components/ui/export-panel";

type ReportPeriod = "dec-2026" | "nov-2026";
type ReportStatus = "complete" | "incomplete" | "passed" | "failed";
type ReportMember = {
  name: string;
  mandatoryCompleted: number;
  sop: "confirmed" | "pending";
  assessment: "passed" | "failed";
  evaluation: "complete" | "incomplete";
};

const reports: Record<ReportPeriod, ReportMember[]> = {
  "dec-2026": [
    {
      name: "Budi Santoso",
      mandatoryCompleted: 4,
      sop: "confirmed",
      assessment: "passed",
      evaluation: "complete",
    },
    {
      name: "Siti Rahmah",
      mandatoryCompleted: 5,
      sop: "confirmed",
      assessment: "passed",
      evaluation: "complete",
    },
    {
      name: "Andi Wijaya",
      mandatoryCompleted: 3,
      sop: "pending",
      assessment: "passed",
      evaluation: "incomplete",
    },
    {
      name: "Dewi Lestari",
      mandatoryCompleted: 4,
      sop: "confirmed",
      assessment: "passed",
      evaluation: "complete",
    },
    {
      name: "Eko Saputra",
      mandatoryCompleted: 4,
      sop: "confirmed",
      assessment: "failed",
      evaluation: "incomplete",
    },
  ],
  "nov-2026": [
    {
      name: "Budi Santoso",
      mandatoryCompleted: 3,
      sop: "confirmed",
      assessment: "passed",
      evaluation: "incomplete",
    },
    {
      name: "Siti Rahmah",
      mandatoryCompleted: 4,
      sop: "confirmed",
      assessment: "passed",
      evaluation: "complete",
    },
    {
      name: "Andi Wijaya",
      mandatoryCompleted: 2,
      sop: "pending",
      assessment: "passed",
      evaluation: "incomplete",
    },
    {
      name: "Dewi Lestari",
      mandatoryCompleted: 4,
      sop: "confirmed",
      assessment: "passed",
      evaluation: "complete",
    },
    {
      name: "Eko Saputra",
      mandatoryCompleted: 3,
      sop: "pending",
      assessment: "failed",
      evaluation: "incomplete",
    },
  ],
};

const translations = {
  id: {
    pageTitle: "Laporan Tim",
    subtitle: "Ringkasan penyelesaian tim untuk periode terpilih.",
    period: "Periode",
    periods: {
      "dec-2026": "Desember 2026",
      "nov-2026": "November 2026",
    },
    export: "Ekspor",
    metrics: {
      mandatory: "Penyelesaian wajib",
      sop: "Konfirmasi SOP",
      assessment: "Asesmen lulus",
      evaluation: "Evaluasi selesai",
    },
    headers: {
      member: "Anggota",
      mandatory: "Wajib",
      sop: "Konfirmasi SOP",
      assessment: "Asesmen",
      evaluation: "Evaluasi",
    },
    statuses: {
      confirmed: "Sudah",
      pending: "Belum",
      passed: "Lulus",
      failed: "Tidak lulus",
      complete: "Selesai",
      incomplete: "Belum",
    },
    exportFilename: (period: string) => `laporan-tim-${period}.csv`,
  },
  en: {
    pageTitle: "Team Reports",
    subtitle: "Team completion summary for the selected period.",
    period: "Period",
    periods: {
      "dec-2026": "December 2026",
      "nov-2026": "November 2026",
    },
    export: "Export",
    metrics: {
      mandatory: "Mandatory completion",
      sop: "SOP confirmation",
      assessment: "Assessments passed",
      evaluation: "Evaluations completed",
    },
    headers: {
      member: "Team member",
      mandatory: "Required",
      sop: "SOP confirmation",
      assessment: "Assessment",
      evaluation: "Evaluation",
    },
    statuses: {
      confirmed: "Confirmed",
      pending: "Pending",
      passed: "Passed",
      failed: "Failed",
      complete: "Complete",
      incomplete: "Incomplete",
    },
    exportFilename: (period: string) => `team-report-${period}.csv`,
  },
} as const;

function percentage(numerator: number, denominator: number) {
  return denominator === 0 ? 0 : Math.round((numerator / denominator) * 100);
}

function escapeCsv(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

function StatusChip({
  status,
  label,
}: {
  status: ReportStatus | "confirmed" | "pending";
  label: string;
}) {
  const tone =
    status === "confirmed" || status === "passed" || status === "complete"
      ? "bg-[#DCFCE7] text-[#15803D]"
      : status === "failed"
        ? "bg-[#FEE2E2] text-[#B91C1C]"
        : "bg-[#F3F4F6] text-text-secondary";

  return (
    <span
      className={`inline-flex min-w-[52px] justify-center rounded-sm px-2 py-1 text-xs leading-[18px] ${tone}`}
    >
      {label}
    </span>
  );
}

export default function TeamReportsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [period, setPeriod] = useState<ReportPeriod>("dec-2026");
  const [exportOpen, setExportOpen] = useState(false);
  const copy = translations[locale];
  const rows = reports[period];

  const metrics = useMemo(() => {
    const memberCount = rows.length;
    const requiredCount = memberCount * 5;

    return [
      {
        id: "mandatory",
        label: copy.metrics.mandatory,
        value: percentage(
          rows.reduce((total, member) => total + member.mandatoryCompleted, 0),
          requiredCount,
        ),
      },
      {
        id: "sop",
        label: copy.metrics.sop,
        value: percentage(
          rows.filter((member) => member.sop === "confirmed").length,
          memberCount,
        ),
      },
      {
        id: "assessment",
        label: copy.metrics.assessment,
        value: percentage(
          rows.filter((member) => member.assessment === "passed").length,
          memberCount,
        ),
      },
      {
        id: "evaluation",
        label: copy.metrics.evaluation,
        value: percentage(
          rows.filter((member) => member.evaluation === "complete").length,
          memberCount,
        ),
      },
    ];
  }, [copy, rows]);

  function exportReport() {
    const headers = [
      copy.headers.member,
      copy.headers.mandatory,
      copy.headers.sop,
      copy.headers.assessment,
      copy.headers.evaluation,
    ];
    const csvRows = rows.map((member) => [
      member.name,
      `${member.mandatoryCompleted}/5`,
      copy.statuses[member.sop],
      copy.statuses[member.assessment],
      copy.statuses[member.evaluation],
    ]);
    const csv = [headers, ...csvRows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\r\n");
    const file = new Blob([`\uFEFF${csv}`], {
      type: "text/csv;charset=utf-8",
    });
    const objectUrl = URL.createObjectURL(file);
    const downloadLink = document.createElement("a");

    downloadLink.href = objectUrl;
    downloadLink.download = copy.exportFilename(period);
    document.body.appendChild(downloadLink);
    downloadLink.click();
    downloadLink.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 0);
  }

  return (
    <ManagerShell
      activePage="reports"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        <label className="flex h-10 w-full max-w-[232px] items-center border border-border-default px-3 text-sm text-text-primary">
          <span className="sr-only">{copy.period}</span>
          <select
            className="w-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onChange={(event) =>
              setPeriod(event.target.value as ReportPeriod)
            }
            value={period}
          >
            {(["dec-2026", "nov-2026"] as const).map((periodOption) => (
              <option key={periodOption} value={periodOption}>
                {copy.periods[periodOption]}
              </option>
            ))}
          </select>
        </label>
        <FilterTrigger
          fields={[
            {
              key: "period",
              label: copy.period,
              onChange: (value) => setPeriod(value as ReportPeriod),
              options: (["dec-2026", "nov-2026"] as const).map(
                (periodOption) => ({
                  label: copy.periods[periodOption],
                  value: periodOption,
                }),
              ),
              placeholder: copy.period,
              value: period,
            },
          ]}
          onReset={() => setPeriod("dec-2026")}
        />
        <div className="relative">
          <button
            className="h-10 rounded-sm bg-brand-navy px-5 text-sm font-semibold text-white hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
            onClick={() => setExportOpen((open) => !open)}
            type="button"
          >
            {copy.export}
          </button>
          {exportOpen && (
            <>
              <div
                aria-hidden="true"
                className="fixed inset-0 z-20"
                onClick={() => setExportOpen(false)}
              />
              <div className="absolute left-0 top-full z-30 mt-2">
                <ExportPanel
                  onDownload={() => {
                    setExportOpen(false);
                    exportReport();
                  }}
                  onCancel={() => setExportOpen(false)}
                  periodOptions={Object.values(copy.periods)}
                  periodPlaceholder={copy.period}
                />
              </div>
            </>
          )}
        </div>
      </div>

      <section
        aria-label={locale === "id" ? "Ringkasan laporan" : "Report summary"}
        className="mt-6 grid grid-cols-2 gap-6 xl:grid-cols-4"
      >
        {metrics.map((metric) => (
          <div key={metric.id}>
            <p className="text-xs leading-[18px] text-text-secondary">
              {metric.label}
            </p>
            <p className="mt-1 text-2xl font-semibold leading-8 text-text-primary">
              {metric.value}%
            </p>
          </div>
        ))}
      </section>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[760px] table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[23%]" />
            <col className="w-[15%]" />
            <col className="w-[20%]" />
            <col className="w-[20%]" />
            <col className="w-[22%]" />
          </colgroup>
          <thead>
            <tr className="h-12 border-b border-border-default bg-[#F3F4F6] text-sm font-medium text-text-secondary">
              <th className="px-4 font-medium">{copy.headers.member}</th>
              <th className="px-4 font-medium">{copy.headers.mandatory}</th>
              <th className="px-4 font-medium">{copy.headers.sop}</th>
              <th className="px-4 font-medium">{copy.headers.assessment}</th>
              <th className="px-4 font-medium">{copy.headers.evaluation}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((member) => (
              <tr
                className="h-[73px] border-b border-border-default text-sm text-text-primary"
                key={member.name}
              >
                <th className="px-4 text-left font-medium">{member.name}</th>
                <td className="px-4 text-text-secondary">
                  {member.mandatoryCompleted}/5
                </td>
                <td className="px-4">
                  <StatusChip
                    label={copy.statuses[member.sop]}
                    status={member.sop}
                  />
                </td>
                <td className="px-4">
                  <StatusChip
                    label={copy.statuses[member.assessment]}
                    status={member.assessment}
                  />
                </td>
                <td className="px-4">
                  <StatusChip
                    label={copy.statuses[member.evaluation]}
                    status={member.evaluation}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ManagerShell>
  );
}
