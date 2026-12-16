import type { Metadata } from "next";
import SuperadminCompetenciesPage from "@/components/superadmin/competencies-page";

export const metadata: Metadata = {
  title: "Kompetensi Superadmin | Corporate LMS",
  description: "Kelola kerangka kompetensi, standar posisi, matriks, dan gap analysis.",
};

export default function Page() {
  return <SuperadminCompetenciesPage />;
}
