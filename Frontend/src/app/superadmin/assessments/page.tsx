import type { Metadata } from "next";
import SuperadminAssessmentsPage from "@/components/superadmin/assessments-page";

export const metadata: Metadata = {
  title: "Asesmen Superadmin | Corporate LMS",
  description: "Kelola asesmen, bank soal, hasil, dan remedial.",
};

export default function Page() {
  return <SuperadminAssessmentsPage />;
}
