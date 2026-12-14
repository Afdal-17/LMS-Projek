import type { Metadata } from "next";
import TeamReportsPage from "@/components/manager/team-reports-page";

export const metadata: Metadata = {
  title: "Laporan Tim | Corporate LMS",
  description: "Ringkasan penyelesaian tim untuk periode terpilih.",
};

export default function Page() {
  return <TeamReportsPage />;
}
