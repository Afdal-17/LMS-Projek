import type { Metadata } from "next";
import SuperadminSystemPage from "@/components/superadmin/system-page";

export const metadata: Metadata = {
  title: "Sistem Superadmin | Corporate LMS",
  description: "Pengaturan lokalisasi, notifikasi, penyimpanan, dan konfigurasi sistem.",
};

export default function Page() {
  return <SuperadminSystemPage />;
}
