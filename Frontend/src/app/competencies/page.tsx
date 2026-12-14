import type { Metadata } from "next";
import CompetenciesPage from "@/components/competencies/competencies-page";

export const metadata: Metadata = {
  title: "Kompetensi Saya | Corporate LMS",
  description: "Ringkasan kompetensi untuk posisi Anda.",
};

export default function Page() {
  return <CompetenciesPage />;
}
