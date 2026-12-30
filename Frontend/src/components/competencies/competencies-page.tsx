"use client";

import { useEffect, useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";
import { EmptyState } from "@/components/ui/empty-error-state";
import { Toast } from "@/components/ui/toast";
import { competencyService } from "@/lib/competencyService";
import { getApiErrorMessage } from "@/lib/api";

interface GapCompetency {
  competency_id: string;
  competency_code: string;
  competency_name_id: string;
  competency_name_en: string;
  required_level_number: number;
  achieved_level_number: number | null;
  status: "met" | "exceeded" | "gap" | "developing";
  gap: number;
}

interface GapResponse {
  employee?: {
    full_name: string;
    position_name?: string;
  };
  summary?: {
    total_required: number;
    met: number;
    exceeded: number;
    gap: number;
    readiness_percent: number;
  };
  competencies?: GapCompetency[];
}

const translations = {
  id: {
    pageTitle: "Kompetensi Saya",
    subtitle: "Ringkasan kompetensi dan kesenjangan untuk posisi Anda.",
    position: "Posisi",
    summary: {
      total: "Kompetensi wajib",
      met: "Terpenuhi / Melampaui",
      gap: "Kesenjangan",
      readiness: "Kesiapan posisi",
    },
    listTitle: "Daftar kompetensi",
    competency: "Kompetensi",
    requiredLevel: "Level wajib",
    achievedLevel: "Level tercapai",
    status: "Status",
    loading: "Memuat data kompetensi...",
    empty: "Belum ada standar kompetensi untuk posisi Anda.",
    loadFailed: "Gagal memuat data kompetensi dari server.",
    statuses: {
      met: "Terpenuhi",
      exceeded: "Melampaui",
      gap: "Kesenjangan",
      developing: "Belum dinilai",
    } as Record<string, string>,
  },
  en: {
    pageTitle: "My Competencies",
    subtitle: "Competency and gap summary for your position.",
    position: "Position",
    summary: {
      total: "Required competencies",
      met: "Met / Exceeded",
      gap: "Gap",
      readiness: "Position readiness",
    },
    listTitle: "Competency list",
    competency: "Competency",
    requiredLevel: "Required level",
    achievedLevel: "Achieved level",
    status: "Status",
    loading: "Loading competencies...",
    empty: "No competency standards defined for your position yet.",
    loadFailed: "Failed to load competencies from server.",
    statuses: {
      met: "Met",
      exceeded: "Exceeded",
      gap: "Gap",
      developing: "Not assessed",
    } as Record<string, string>,
  },
} as const;

export default function CompetenciesPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const [gapData, setGapData] = useState<GapResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    setLoading(true);
    competencyService
      .getMyGap()
      .then((res) => setGapData(res?.data ?? null))
      .catch((err) => {
        setGapData(null);
        setNotice(getApiErrorMessage(err, copy.loadFailed));
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [locale]);

  const competencies = gapData?.competencies ?? [];
  const summary = gapData?.summary;

  const summaryRows = [
    { label: copy.summary.total, value: String(summary?.total_required ?? 0) },
    { label: copy.summary.met, value: String((summary?.met ?? 0) + (summary?.exceeded ?? 0)) },
    { label: copy.summary.gap, value: String(summary?.gap ?? 0) },
    { label: copy.summary.readiness, value: `${summary?.readiness_percent ?? 0}%` },
  ];

  return (
    <EmployeeShell
      activePage="competencies"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      {loading ? (
        <p className="mt-6 text-sm text-text-secondary">{copy.loading}</p>
      ) : (
        <>
          <section aria-label={copy.position} className="mt-6">
            <div className="flex items-center justify-between gap-4 bg-[#F3F4F6] px-4 py-3 text-sm">
              <h2 className="font-semibold text-text-primary">{copy.position}</h2>
              <p className="font-semibold text-text-primary">
                {gapData?.employee?.position_name || "—"}
              </p>
            </div>
            <dl>
              {summaryRows.map((row) => (
                <div
                  className="flex min-h-10 items-center justify-between gap-4 border-b border-border-default px-4 py-2 text-sm"
                  key={row.label}
                >
                  <dt className="text-text-secondary">{row.label}</dt>
                  <dd className="text-right text-text-primary">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section aria-labelledby="competencies-heading" className="mt-6">
            <h2 className="mb-3 text-base font-semibold leading-6 text-text-primary" id="competencies-heading">
              {copy.listTitle}
            </h2>

            {competencies.length === 0 ? (
              <EmptyState message={copy.empty} />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] table-fixed border-collapse text-left">
                  <colgroup>
                    <col className="w-[40%]" />
                    <col className="w-[18%]" />
                    <col className="w-[18%]" />
                    <col className="w-[24%]" />
                  </colgroup>
                  <thead>
                    <tr className="h-11 border-b border-border-default bg-[#F3F4F6] text-sm text-text-secondary">
                      <th className="px-4 font-normal">{copy.competency}</th>
                      <th className="px-4 font-normal">{copy.requiredLevel}</th>
                      <th className="px-4 font-normal">{copy.achievedLevel}</th>
                      <th className="px-4 font-normal">{copy.status}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {competencies.map((competency) => (
                      <tr
                        className="h-[52px] border-b border-border-default text-sm text-text-primary"
                        key={competency.competency_id}
                      >
                        <th className="px-4 text-left font-normal">
                          {locale === "en" ? competency.competency_name_en : competency.competency_name_id}
                        </th>
                        <td className="px-4">Level {competency.required_level_number}</td>
                        <td className="px-4">
                          {competency.achieved_level_number !== null
                            ? `Level ${competency.achieved_level_number}`
                            : "—"}
                        </td>
                        <td className="px-4">
                          <span
                            className={`inline-flex rounded-sm px-2 py-1 text-xs leading-[18px] ${
                              competency.status === "met" || competency.status === "exceeded"
                                ? "bg-[#DCFCE7] text-[#15803D]"
                                : competency.status === "gap"
                                  ? "bg-[#FEF3C7] text-[#B45309]"
                                  : "bg-[#F3F4F6] text-text-secondary"
                            }`}
                          >
                            {copy.statuses[competency.status] ?? competency.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {notice && <Toast message={notice} type="warning" onClose={() => setNotice("")} />}
    </EmployeeShell>
  );
}
