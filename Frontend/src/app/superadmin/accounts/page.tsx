import type { Metadata } from "next";
import AccountsAccessPage from "@/components/superadmin/accounts-access-page";

export const metadata: Metadata = {
  title: "Akun & Akses Superadmin | Corporate LMS",
  description: "Kelola akun pengguna, peran akses, izin sistem, dan cakupan departemen.",
};

export default function Page() {
  return <AccountsAccessPage />;
}
