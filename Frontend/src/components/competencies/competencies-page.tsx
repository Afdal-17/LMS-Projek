"use client";

import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

const competencies = {
  id: [
    {
      name: "Penerimaan Barang",
      required: "2/3",
      achieved: "2/3",
      status: "met",
    },
    {
      name: "Penyimpanan dan Penataan Barang",
      required: "2/3",
      achieved: "1/3",
      status: "gap",
    },
    {
      name: "Pengendalian Persediaan",
      required: "2/3",
      achieved: "2/3",
      status: "met",
    },
    {
      name: "Keselamatan Kerja Gudang",
      required: "2/3",
      achieved: "1/3",
      status: "gap",
    },
    {
      name: "Pengoperasian Peralatan Gudang",
      required: "2/3",
      achieved: "—",
      status: "notAssessed",
    },
  ],
  en: [
    {
      name: "Goods Receiving",
      required: "2/3",
      achieved: "2/3",
      status: "met",
    },
    {
      name: "Goods Storage and Organization",
      required: "2/3",
      achieved: "1/3",
      status: "gap",
    },
    {
      name: "Inventory Control",
      required: "2/3",
      achieved: "2/3",
      status: "met",
    },
    {
      name: "Warehouse Safety",
      required: "2/3",
      achieved: "1/3",
      status: "gap",
    },
    {
      name: "Warehouse Equipment Operation",
      required: "2/3",
      achieved: "—",
      status: "notAssessed",
    },
  ],
} as const;

type CompetencyStatus = (typeof competencies.id)[number]["status"];

const translations = {
  id: {
    pageTitle: "Kompetensi Saya",
    subtitle: "Ringkasan kompetensi untuk posisi Anda.",
    position: "Posisi",
    jobTitle: "Staf Gudang",
    summary: {
      courses: "Kursus",
      coursesValue: "3 dari 5 selesai",
      sop: "Konfirmasi SOP",
      sopValue: "4 dari 5 dikonfirmasi",
      assessments: "Asesmen",
      assessmentsValue: "Belum selesai",
      practical: "Evaluasi praktik",
      practicalValue: "Belum dinilai",
    },
    listTitle: "Daftar kompetensi",
    competency: "Kompetensi",
    requiredLevel: "Level wajib",
    achievedLevel: "Level tercapai",
    status: "Status",
    statuses: {
      met: "Terpenuhi",
      gap: "Kesenjangan",
      notAssessed: "Belum dinilai",
    },
  },
  en: {
    pageTitle: "My Competencies",
    subtitle: "Competency summary for your position.",
    position: "Position",
    jobTitle: "Warehouse Staff",
    summary: {
      courses: "Courses",
      coursesValue: "3 of 5 complete",
      sop: "SOP confirmations",
      sopValue: "4 of 5 confirmed",
      assessments: "Assessments",
      assessmentsValue: "Not complete",
      practical: "Practical evaluation",
      practicalValue: "Not assessed",
    },
    listTitle: "Competency list",
    competency: "Competency",
    requiredLevel: "Required level",
    achievedLevel: "Achieved level",
    status: "Status",
    statuses: {
      met: "Met",
      gap: "Gap",
      notAssessed: "Not assessed",
    },
  },
} as const;

export default function CompetenciesPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const copy = translations[locale];
  const statusLabel: Record<CompetencyStatus, string> = copy.statuses;

  const summaryRows = [
    {
      label: copy.summary.courses,
      value: copy.summary.coursesValue,
    },
    {
      label: copy.summary.sop,
      value: copy.summary.sopValue,
    },
    {
      label: copy.summary.assessments,
      value: copy.summary.assessmentsValue,
    },
    {
      label: copy.summary.practical,
      value: copy.summary.practicalValue,
    },
  ];

  return (
    <EmployeeShell
      activePage="competencies"
      locale={locale}
      onLocaleChange={setLocale}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <section aria-label={copy.position} className="mt-6">
        <div className="flex items-center justify-between gap-4 bg-[#F3F4F6] px-4 py-3 text-sm">
          <h2 className="font-semibold text-text-primary">{copy.position}</h2>
          <p className="font-semibold text-text-primary">{copy.jobTitle}</p>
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
        <h2
          className="mb-3 text-base font-semibold leading-6 text-text-primary"
          id="competencies-heading"
        >
          {copy.listTitle}
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] table-fixed border-collapse text-left">
            <colgroup>
              <col className="w-[38%]" />
              <col className="w-[16%]" />
              <col className="w-[16%]" />
              <col className="w-[30%]" />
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
              {competencies[locale].map((competency) => (
                <tr
                  className="h-[52px] border-b border-border-default text-sm text-text-primary"
                  key={competency.name}
                >
                  <th className="px-4 text-left font-normal">
                    {competency.name}
                  </th>
                  <td className="px-4">{competency.required}</td>
                  <td className="px-4">{competency.achieved}</td>
                  <td className="px-4">
                    <span
                      className={`inline-flex rounded-sm px-2 py-1 text-xs leading-[18px] ${
                        competency.status === "met"
                          ? "bg-[#DCFCE7] text-[#15803D]"
                          : competency.status === "gap"
                            ? "bg-[#FEF3C7] text-[#B45309]"
                            : "bg-[#F3F4F6] text-text-secondary"
                      }`}
                    >
                      {statusLabel[competency.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </EmployeeShell>
  );
}
