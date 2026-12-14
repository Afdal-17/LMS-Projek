import type { Metadata } from "next";
import ProfilePage from "@/components/profile/profile-page";

export const metadata: Metadata = {
  title: "Profil & Preferensi | Corporate LMS",
  description: "Data karyawan dan preferensi akun Anda.",
};

export default function Page() {
  return <ProfilePage />;
}
