import type { Metadata } from "next";
import HrAssessmentResultsPage from "@/components/hr/hr-assessment-results-page";

export const metadata: Metadata = {
  title: "Hasil Asesmen HR | Corporate LMS",
  description: "Nilai dan percobaan asesmen seluruh karyawan.",
};

export default function Page() {
  return <HrAssessmentResultsPage />;
}
