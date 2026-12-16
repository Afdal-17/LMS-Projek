import type { Metadata } from "next";
import SuperadminCertificationsPage from "@/components/superadmin/certifications-page";

export const metadata: Metadata = {
  title: "Sertifikasi Superadmin | Corporate LMS",
  description: "Kelola template sertifikat, sertifikat terbit, dan perpanjangan.",
};

export default function Page() {
  return <SuperadminCertificationsPage />;
}
