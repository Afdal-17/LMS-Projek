import type { Metadata } from "next";
import SopCompliancePage from "@/components/manager/sop-compliance-page";

export const metadata: Metadata = {
  title: "Kepatuhan SOP | Corporate LMS",
  description: "Pantau status konfirmasi SOP anggota tim Anda.",
};

export default function Page() {
  return <SopCompliancePage />;
}
