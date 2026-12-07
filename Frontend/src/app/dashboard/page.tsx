import type { Metadata } from "next";
import Dashboard from "@/components/dashboard/dashboard";

export const metadata: Metadata = {
  title: "Dashboard | Corporate LMS",
  description: "Ringkasan tugas, kompetensi, dan jalur pembelajaran Anda.",
};

export default function DashboardPage() {
  return <Dashboard />;
}
