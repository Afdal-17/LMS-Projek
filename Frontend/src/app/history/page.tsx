import type { Metadata } from "next";
import HistoryPage from "@/components/history/history-page";

export const metadata: Metadata = {
  title: "Riwayat | Corporate LMS",
  description: "Catatan belajar, asesmen, dan konfirmasi Anda.",
};

export default function Page() {
  return <HistoryPage />;
}
