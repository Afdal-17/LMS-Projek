import type { Metadata } from "next";
import LearningMonitoringPage from "@/components/manager/learning-monitoring-page";

export const metadata: Metadata = {
  title: "Pantau Pembelajaran | Corporate LMS",
  description: "Pantau progres pembelajaran wajib anggota tim Anda.",
};

export default function Page() {
  return <LearningMonitoringPage />;
}
