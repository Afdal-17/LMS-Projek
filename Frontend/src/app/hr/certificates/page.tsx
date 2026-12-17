import type { Metadata } from "next";
import HrCertificatesPage from "@/components/hr/hr-certificates-page";

export const metadata: Metadata = {
  title: "Sertifikat HR | Corporate LMS",
  description: "Sertifikat terbit dan masa berlakunya.",
};

export default function Page() {
  return <HrCertificatesPage />;
}
