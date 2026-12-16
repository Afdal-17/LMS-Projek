import type { Metadata } from "next";
import SuperadminReportsPage from "@/components/superadmin/reports-page";

export const metadata: Metadata = {
  title: "Laporan Superadmin | Corporate LMS",
  description: "Unduh laporan pembelajaran dan kepatuhan.",
};

export default function Page() {
  return <SuperadminReportsPage />;
}
