import type { Metadata } from "next";
import CertificatesPage from "@/components/certificates/certificates-page";

export const metadata: Metadata = {
  title: "Sertifikat | Corporate LMS",
  description: "Sertifikat yang Anda miliki dan masa berlakunya.",
};

export default function Page() {
  return <CertificatesPage />;
}
