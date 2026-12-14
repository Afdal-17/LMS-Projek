import type { Metadata } from "next";
import ManagerDashboard from "@/components/manager/manager-dashboard";

export const metadata: Metadata = {
  title: "Dashboard Manager | Corporate LMS",
  description: "Ringkasan aktivitas dan tindak lanjut tim Anda.",
};

export default function Page() {
  return <ManagerDashboard />;
}
