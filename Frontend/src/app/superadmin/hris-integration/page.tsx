import type { Metadata } from "next";
import SuperadminHrisIntegrationPage from "@/components/superadmin/hris-integration-page";

export const metadata: Metadata = {
  title: "Integrasi HRIS Superadmin | Corporate LMS",
  description: "Kelola koneksi, sinkronisasi, log, dan pemetaan data HRIS.",
};

export default function Page() {
  return <SuperadminHrisIntegrationPage />;
}
