import type { Metadata } from "next";
import HrPracticalEvaluationsPage from "@/components/hr/hr-practical-evaluations-page";

export const metadata: Metadata = {
  title: "Hasil Evaluasi Praktik HR | Corporate LMS",
  description: "Hasil penilaian praktik yang sudah dipublikasikan.",
};

export default function Page() {
  return <HrPracticalEvaluationsPage />;
}
