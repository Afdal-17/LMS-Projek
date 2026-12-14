import type { Metadata } from "next";
import AssessmentResultsPage from "@/components/manager/assessment-results-page";

export const metadata: Metadata = {
  title: "Hasil Asesmen | Corporate LMS",
  description: "Nilai dan percobaan asesmen tim Anda.",
};

export default function Page() {
  return <AssessmentResultsPage />;
}
