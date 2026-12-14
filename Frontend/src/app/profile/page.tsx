import { Suspense } from "react";
import type { Metadata } from "next";
import ProfilePage from "@/components/profile/profile-page";

export const metadata: Metadata = {
  title: "Profil & Preferensi | Corporate LMS",
  description: "Data karyawan dan preferensi akun Anda.",
};

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <ProfilePage />
    </Suspense>
  );
}
