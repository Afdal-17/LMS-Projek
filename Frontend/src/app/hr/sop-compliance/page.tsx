import type { Metadata } from "next";
import HrSopCompliancePage from "@/components/hr/hr-sop-compliance-page";

export const metadata: Metadata = {
  title: "Kepatuhan SOP HR | Corporate LMS",
  description: "Status konfirmasi SOP dan pengingat untuk karyawan.",
};

export default function Page() {
  return <HrSopCompliancePage />;
}
