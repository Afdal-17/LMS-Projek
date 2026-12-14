"use client";

import { useMemo, useState } from "react";
import { ManagerShell } from "@/components/manager/manager-shell";
import { useEmployeeLocale } from "@/lib/employee-locale";

type RecommendationArea = "storage" | "receiving" | "safety";
type Recommendation = {
  id: string;
  member: string;
  competency: RecommendationArea;
  course: RecommendationArea;
};

const recommendations: Recommendation[] = [
  {
    id: "budi-storage",
    member: "Budi Santoso",
    competency: "storage",
    course: "storage",
  },
  {
    id: "siti-receiving",
    member: "Siti Rahmah",
    competency: "receiving",
    course: "receiving",
  },
  {
    id: "andi-safety",
    member: "Andi Wijaya",
    competency: "safety",
    course: "safety",
  },
  {
    id: "dewi-storage",
    member: "Dewi Lestari",
    competency: "storage",
    course: "storage",
  },
];

const translations = {
  id: {
    pageTitle: "Rekomendasi",
    subtitle: "Rekomendasi pengembangan dari hasil evaluasi tim.",
    memberFilter: "Anggota",
    allMembers: "Semua anggota",
    gap: "Kesenjangan",
    level: "2/3",
    competencies: {
      storage: "Penataan dan penyimpanan",
      receiving: "Penerimaan barang",
      safety: "Keselamatan kerja",
    },
    courses: {
      storage: "Penataan dan Penyimpanan Barang",
      receiving: "Prosedur Penerimaan Barang",
      safety: "Keselamatan Kerja di Gudang",
    },
    assign: "Tugaskan",
    unavailable:
      "Rekomendasi belum ditugaskan karena layanan penugasan pembelajaran belum terhubung.",
    closeNotice: "Tutup pemberitahuan",
    close: "Tutup",
    noResults: "Tidak ada rekomendasi untuk anggota ini.",
  },
  en: {
    pageTitle: "Recommendations",
    subtitle: "Development recommendations based on team evaluations.",
    memberFilter: "Team member",
    allMembers: "All team members",
    gap: "Gap",
    level: "2/3",
    competencies: {
      storage: "Arrangement and storage",
      receiving: "Goods receiving",
      safety: "Workplace safety",
    },
    courses: {
      storage: "Goods Arrangement and Storage",
      receiving: "Goods Receiving Procedures",
      safety: "Warehouse Workplace Safety",
    },
    assign: "Assign",
    unavailable:
      "This recommendation was not assigned because the learning assignment service is not connected yet.",
    closeNotice: "Close notification",
    close: "Close",
    noResults: "There are no recommendations for this team member.",
  },
} as const;

export default function RecommendationsPage() {
  const { locale, setLocale } = useEmployeeLocale();
  const [memberFilter, setMemberFilter] = useState("all");
  const [notice, setNotice] = useState("");
  const copy = translations[locale];

  const memberNames = useMemo(
    () => [...new Set(recommendations.map((recommendation) => recommendation.member))],
    [],
  );
  const filteredRecommendations = recommendations.filter(
    (recommendation) =>
      memberFilter === "all" || recommendation.member === memberFilter,
  );

  return (
    <ManagerShell
      activePage="recommendations"
      locale={locale}
      onLocaleChange={(nextLocale) => {
        setLocale(nextLocale);
        setNotice("");
      }}
      pageTitle={copy.pageTitle}
    >
      <p className="text-sm leading-5 text-text-secondary">{copy.subtitle}</p>

      <label className="mt-6 flex h-10 w-full max-w-[208px] items-center border border-border-default px-3 text-sm text-text-primary">
        <span className="sr-only">{copy.memberFilter}</span>
        <select
          className="w-full bg-transparent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
          onChange={(event) => setMemberFilter(event.target.value)}
          value={memberFilter}
        >
          <option value="all">{copy.allMembers}</option>
          {memberNames.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </label>

      <section
        aria-label={locale === "id" ? "Daftar rekomendasi" : "Recommendations"}
        className="mt-6 space-y-6"
      >
        {filteredRecommendations.map((recommendation) => (
          <article
            className="flex flex-col justify-between gap-5 rounded-md border border-border-default px-6 py-5 sm:flex-row sm:items-center"
            key={recommendation.id}
          >
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-text-primary">
                {recommendation.member}
              </h2>
              <p className="mt-2 text-sm leading-5 text-text-secondary">
                {copy.gap}: {copy.competencies[recommendation.competency]} ·{" "}
                {copy.level}
              </p>
              <p className="mt-2 text-sm leading-5 text-text-secondary">
                {locale === "id" ? "Kursus" : "Course"}:{" "}
                {copy.courses[recommendation.course]}
              </p>
            </div>
            <button
              className="h-10 shrink-0 rounded-sm border border-border-default px-3 text-sm text-text-primary hover:bg-[#F9FAFB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-action-link"
              onClick={() => setNotice(copy.unavailable)}
              type="button"
            >
              {copy.assign}
            </button>
          </article>
        ))}
        {filteredRecommendations.length === 0 && (
          <p
            className="bg-[#F9FAFB] px-4 py-6 text-sm text-text-secondary"
            role="status"
          >
            {copy.noResults}
          </p>
        )}
      </section>

      {notice && (
        <div
          aria-live="polite"
          className="mt-4 flex items-center justify-between gap-4 border border-border-default bg-[#F9FAFB] px-4 py-3 text-sm text-text-secondary"
          role="status"
        >
          <span>{notice}</span>
          <button
            aria-label={copy.closeNotice}
            className="shrink-0 text-action-link hover:underline"
            onClick={() => setNotice("")}
            type="button"
          >
            {copy.close}
          </button>
        </div>
      )}
    </ManagerShell>
  );
}
