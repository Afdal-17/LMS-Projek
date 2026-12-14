"use client";

import { useState } from "react";
import { EmployeeShell } from "@/components/layout/employee-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

const assessments = {
  id: [
    {
      title: "Keselamatan dan Kesehatan Kerja",
      type: "final",
      deadline: "05 Des 2026",
      attempts: "0/3",
      passingScore: "80/100",
    },
    {
      title: "Penerimaan Barang",
      type: "sopQuiz",
      deadline: "08 Des 2026",
      attempts: "0/3",
      passingScore: "75/100",
    },
    {
      title: "Penyimpanan dan Penataan Barang",
      type: "final",
      deadline: "10 Des 2026",
      attempts: "1/3",
      passingScore: "80/100",
    },
    {
      title: "Keamanan Informasi Dasar",
      type: "quiz",
      deadline: "12 Des 2026",
      attempts: "0/2",
      passingScore: "75/100",
    },
    {
      title: "Etika dan Kepatuhan Kerja",
      type: "final",
      deadline: "15 Des 2026",
      attempts: "0/3",
      passingScore: "80/100",
    },
  ],
  en: [
    {
      title: "Occupational Health and Safety",
      type: "final",
      deadline: "05 Dec 2026",
      attempts: "0/3",
      passingScore: "80/100",
    },
    {
      title: "Goods Receiving",
      type: "sopQuiz",
      deadline: "08 Dec 2026",
      attempts: "0/3",
      passingScore: "75/100",
    },
    {
      title: "Goods Storage and Organization",
      type: "final",
      deadline: "10 Dec 2026",
      attempts: "1/3",
      passingScore: "80/100",
    },
    {
      title: "Information Security Basics",
      type: "quiz",
      deadline: "12 Dec 2026",
      attempts: "0/2",
      passingScore: "75/100",
    },
    {
      title: "Workplace Ethics and Compliance",
      type: "final",
      deadline: "15 Dec 2026",
      attempts: "0/3",
      passingScore: "80/100",
    },
  ],
} as const;

type AssessmentType = (typeof assessments.id)[number]["type"];

const translations = {
  id: {
    pageTitle: "Asesmen",
    subtitle: "Ujian yang perlu Anda selesaikan.",
    title: "Judul",
    type: "Jenis",
    deadline: "Batas",
    attempts: "Percobaan",
    passingScore: "Nilai kelulusan",
    action: "Aksi",
    types: {
      final: "Ujian akhir",
      sopQuiz: "Kuis SOP",
      quiz: "Kuis",
    },
    start: "Mulai",
    unavailable: (title: string) =>
      `Asesmen "${title}" belum terhubung ke layanan LMS.`,
    closeNotice: "Tutup pemberitahuan",
    close: "Tutup",
  },
  en: {
    pageTitle: "Assessments",
    subtitle: "Assessments you need to complete.",
    title: "Title",
    type: "Type",
    deadline: "Due date",
    attempts: "Attempts",
    passingScore: "Passing score",
    action: "Action",
    types: {
      final: "Final exam",
      sopQuiz: "SOP quiz",
      quiz: "Quiz",
    },
    start: "Start",
    unavailable: (title: string) =>
      `"${title}" is not connected to the LMS yet.`,
    closeNotice: "Close notification",
    close: "Close",
  },
} as const;

export default function AssessmentsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [actionNotice, setActionNotice] = useState("");
  const copy = translations[locale];
  const typeLabel: Record<AssessmentType, string> = copy.types;

  return (
    <EmployeeShell
      activePage="assessments"
      locale={locale}
      onLocaleChange={(nextLocale) => {
        setLocale(nextLocale);
        setActionNotice("");
      }}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[800px] table-fixed border-collapse text-left">
          <colgroup>
            <col className="w-[28%]" />
            <col className="w-[13%]" />
            <col className="w-[13%]" />
            <col className="w-[11%]" />
            <col className="w-[16%]" />
            <col className="w-[19%]" />
          </colgroup>
          <thead>
            <tr className="h-11 border-b border-border-default bg-[#F3F4F6] text-sm text-text-secondary">
              <th className="px-4 font-normal">{copy.title}</th>
              <th className="px-4 font-normal">{copy.type}</th>
              <th className="px-4 font-normal">{copy.deadline}</th>
              <th className="px-4 font-normal">{copy.attempts}</th>
              <th className="px-4 font-normal">{copy.passingScore}</th>
              <th className="px-4 font-normal">{copy.action}</th>
            </tr>
          </thead>
          <tbody>
            {assessments[locale].map((assessment) => (
              <tr
                className="h-[60px] border-b border-border-default text-sm text-text-primary"
                key={assessment.title}
              >
                <th className="px-4 text-left font-normal">
                  {assessment.title}
                </th>
                <td className="px-4">{typeLabel[assessment.type]}</td>
                <td className="px-4">{assessment.deadline}</td>
                <td className="px-4">{assessment.attempts}</td>
                <td className="px-4">{assessment.passingScore}</td>
                <td className="px-4">
                  <button
                    className="text-sm text-action-link hover:underline"
                    onClick={() =>
                      setActionNotice(copy.unavailable(assessment.title))
                    }
                    type="button"
                  >
                    {copy.start}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {actionNotice && (
        <div
          aria-live="polite"
          className="mt-4 flex items-center justify-between gap-4 border border-border-default bg-[#F9FAFB] px-4 py-3 text-sm text-text-secondary"
          role="status"
        >
          <span>{actionNotice}</span>
          <button
            aria-label={copy.closeNotice}
            className="shrink-0 text-action-link hover:underline"
            onClick={() => setActionNotice("")}
            type="button"
          >
            {copy.close}
          </button>
        </div>
      )}
    </EmployeeShell>
  );
}
