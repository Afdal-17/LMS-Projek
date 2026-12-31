import { Suspense } from "react";
import type { Metadata } from "next";
import NotificationsPage from "@/components/notifications/notifications-page";

export const metadata: Metadata = {
  title: "Notifikasi | Corporate LMS",
  description: "Seluruh notifikasi Anda dalam satu halaman: filter status dan jenis, tandai dibaca per item.",
};

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <NotificationsPage />
    </Suspense>
  );
}
