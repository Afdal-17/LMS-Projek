import type { Metadata } from "next";
import HrCompetencyMatrixPage from "@/components/hr/hr-competency-matrix-page";

export const metadata: Metadata = {
  title: "Matriks dan Gap Kompetensi HR | Corporate LMS",
  description: "Level tercapai karyawan per kompetensi dan kesenjangannya.",
};

export default function Page() {
  return <HrCompetencyMatrixPage />;
}
