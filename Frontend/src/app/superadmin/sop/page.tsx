import type { Metadata } from "next";
import SopManagementPage from "@/components/superadmin/sop-management-page";

export const metadata: Metadata = {
  title: "Manajemen SOP Superadmin | Corporate LMS",
  description: "Kelola pustaka SOP, kategori, versi, dan alur persetujuan.",
};

export default function Page() {
  return <SopManagementPage />;
}
