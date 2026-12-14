import type { Metadata } from "next";
import CompetencyMatrixPage from "@/components/manager/competency-matrix-page";

export const metadata: Metadata = {
  title: "Matriks Kompetensi | Corporate LMS",
  description: "Level kompetensi setiap anggota tim.",
};

export default function Page() {
  return <CompetencyMatrixPage />;
}
