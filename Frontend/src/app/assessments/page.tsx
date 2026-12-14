import type { Metadata } from "next";
import AssessmentsPage from "@/components/assessments/assessments-page";

export const metadata: Metadata = {
  title: "Asesmen | Corporate LMS",
  description: "Daftar asesmen yang perlu Anda selesaikan.",
};

export default function Page() {
  return <AssessmentsPage />;
}
