import type { Metadata } from "next";
import OrganizationPage from "@/components/superadmin/organization-page";

export const metadata: Metadata = {
  title: "Organisasi Superadmin | Corporate LMS",
  description: "Kelola data karyawan, departemen, jabatan, dan struktur organisasi korporat.",
};

export default function Page() {
  return <OrganizationPage />;
}
