import type { Metadata } from "next";
import HrReportsPage from "@/components/hr/hr-reports-page";

export const metadata: Metadata = {
  title: "Laporan HR | Corporate LMS",
  description: "Unduh laporan penyelesaian dan kepatuhan perusahaan.",
};

export default function Page() {
  return <HrReportsPage />;
}
