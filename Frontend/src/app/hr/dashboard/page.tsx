import type { Metadata } from "next";
import HrDashboard from "@/components/hr/hr-dashboard";

export const metadata: Metadata = {
  title: "Dashboard HR | Corporate LMS",
  description: "Ringkasan kepatuhan pelatihan perusahaan.",
};

export default function Page() {
  return <HrDashboard />;
}
